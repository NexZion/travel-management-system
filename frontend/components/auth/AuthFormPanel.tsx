
import type { ReactNode } from "react";

type AuthFormPanelProps = {
  children: ReactNode;
  layout?: "default" | "login";
};

export default function AuthFormPanel({
  children,
  layout = "default",
}: AuthFormPanelProps) {
  const isLoginLayout = layout === "login";

  return (
    <section
      className={
        isLoginLayout
        ? "flex min-h-screen w-full items-center justify-center bg-bg px-5 py-10 sm:px-8 lg:w-1/2 lg:px-12 xl:items-start xl:px-[126px] xl:py-[100px]"
          : "flex min-h-screen w-full items-center justify-center bg-bg px-5 py-10 sm:px-8 lg:w-1/2 lg:px-12 xl:px-20"
      }
    >
      <div
        className={`w-full ${
          isLoginLayout ? "max-w-md xl:max-w-[468px]" : "max-w-md"
        }`}
      >
        {children}
      </div>
    </section>
  );
}
