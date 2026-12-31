import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto, } from './dto/change-password.dto';
import { UserStatus } from './dto/update-user-status.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { AuditService } from 'src/common/services/audit.service';
import { AssignRoleDto } from './dto/assign-role.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {

    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) {}

    async getProfile(userId:string){

        return this.prisma.user.findUnique({

            where:{
                id:userId,
            },

            select:{
                id:true,
                full_name:true,
                email:true,
                phone:true,
                avatar:true,
                is_verified:true,
                status:true,
                created_at:true,
            }
        });
    }

    async updateProfile( userId:string, dto:UpdateProfileDto){

        return this.prisma.user.update({

            where:{
                id:userId,
            },

            data:{
                ...dto,
            },

            select:{
                id:true,
                full_name:true,
                email:true,
                phone:true,
                avatar:true,
            }
        });
    }

    async changePassword( userId:string, dto:ChangePasswordDto, ){

        const user = await this.prisma.user.findUnique({
            where:{
                id:userId,
            },
        });

        if(!user){
            throw new BadRequestException(
            'User not found'
            );
        }

        const passwordMatch = await bcrypt.compare(
            dto.currentPassword,
            user.password
        );

        if(!passwordMatch){
            throw new BadRequestException(
            'Current password is incorrect'
            );
        }

        const hashedPassword = await bcrypt.hash(
            dto.newPassword,
            10
        );


        return this.prisma.user.update({
            where:{
                id:userId,
            },

            data:{
                password:hashedPassword,
            },

            select:{
                id:true,
                email:true,
                full_name:true,
            }
        });
    }

    async updateStatus(id: string, status: UserStatus, actorId: string) {
        const result = await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { id },
                select: { id: true, status: true },
            });

            if (!user) {
                throw new NotFoundException('User not found');
            }

            if (id === actorId && status !== UserStatus.ACTIVE) {
                throw new ForbiddenException(
                    'Administrators cannot deactivate their own account',
                );
            }

            const updatedUser = await tx.user.update({
                where: { id },
                data: { status },
                select: {
                    id: true,
                    full_name: true,
                    email: true,
                    status: true,
                },
            });

            if (user.status !== status) {
                await tx.userStatusHistory.create({
                    data: {
                        userId: id,
                        previousStatus: user.status,
                        newStatus: status,
                        changedById: actorId,
                    },
                });
            }

            return { user: updatedUser, previousStatus: user.status };
        });

        if (result.previousStatus !== status) {
            await this.auditService.log({
                action: 'ADMIN_USER_STATUS_UPDATE',
                userId: actorId,
                metadata: {
                    targetUserId: id,
                    previousStatus: result.previousStatus,
                    newStatus: status,
                },
            });
        }

        return result.user;
    }

    async findAll(filters: GetUsersDto) {

        const {
            search,
            role,
            status,
            page = 1,
            limit = 10,
        } = filters;

        const skip = (page - 1) * limit;

        const where: Prisma.UserWhereInput = {
            ...(status && { status }),
            ...(search && {
                OR: [
                {
                    full_name: {
                    contains: search,
                    mode: 'insensitive',
                    },
                },
                {
                    email: {
                    contains: search,
                    mode: 'insensitive',
                    },
                },
                {
                    phone: {
                    contains: search,
                    mode: 'insensitive',
                    },
                },
                ],
                }),
                ...(role && {
                    roles: {
                    some: {
                        role: {
                        name: role,
                        },
                    },
                    },
                }),
            };

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                select: {
                    id: true,
                    full_name: true,
                    email: true,
                    phone: true,
                    avatar: true,
                    is_verified: true,
                    status: true,
                    created_at: true,
                    roles: {
                    select: {
                        role: {
                            select: { id: true, name: true },
                        },
                    },
                    },
                },
                skip,
                take: limit,
                orderBy: { created_at: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            data: users,
            page,
            limit,
            total,
        };
    }

    async findById(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                full_name: true,
                email: true,
                phone: true,
                avatar: true,
                is_verified: true,
                status: true,
                created_at: true,
                updated_at: true,
                roles: {
                    select: {
                        role: {
                            select: { id: true, name: true },
                        },
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async assignRole(userId: string, dto: AssignRoleDto, actorId: string) {
        const [user, role] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true },
            }),
            this.prisma.role.findUnique({
                where: { id: dto.roleId },
                select: { id: true, name: true },
            }),
        ]);

        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (!role) {
            throw new NotFoundException('Role not found');
        }

        let assignment;
        try {
            assignment = await this.prisma.userRole.create({
                data: { userId, roleId: role.id },
                select: {
                    userId: true,
                    roleId: true,
                    role: { select: { name: true } },
                },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('User already has this role');
            }
            throw error;
        }

        await this.auditService.log({
            action: 'ADMIN_USER_ROLE_ASSIGN',
            userId: actorId,
            metadata: {
                targetUserId: userId,
                roleId: role.id,
                roleName: role.name,
            },
        });

        return assignment;
    }

    async removeRole(userId: string, roleId: string, actorId: string) {
        const [user, role, assignment] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true },
            }),
            this.prisma.role.findUnique({
                where: { id: roleId },
                select: { id: true, name: true },
            }),
            this.prisma.userRole.findUnique({
                where: { userId_roleId: { userId, roleId } },
                select: { id: true },
            }),
        ]);

        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (!role || !assignment) {
            throw new NotFoundException('Role assignment not found');
        }
        if (
            userId === actorId &&
            role.name === 'ADMIN'
        ) {
            throw new ForbiddenException(
                'Administrators cannot remove their own ADMIN role',
            );
        }

        await this.prisma.userRole.delete({
            where: { userId_roleId: { userId, roleId } },
        });

        await this.auditService.log({
            action: 'ADMIN_USER_ROLE_REMOVE',
            userId: actorId,
            metadata: {
                targetUserId: userId,
                roleId: role.id,
                roleName: role.name,
            },
        });

        return { userId, roleId, roleName: role.name };
    }
}
