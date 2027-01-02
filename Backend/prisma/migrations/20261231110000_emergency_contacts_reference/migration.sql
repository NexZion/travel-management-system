CREATE TABLE "emergency_contacts" (
    "id" TEXT NOT NULL,
    "district_id" TEXT,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "is_24h" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "emergency_contacts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "emergency_contacts_district_sort_idx"
    ON "emergency_contacts"("district_id", "sort_order");

ALTER TABLE "emergency_contacts"
    ADD CONSTRAINT "emergency_contacts_district_id_fkey"
    FOREIGN KEY ("district_id") REFERENCES "District"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
