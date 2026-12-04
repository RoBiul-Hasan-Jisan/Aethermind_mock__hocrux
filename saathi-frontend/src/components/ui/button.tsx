import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border-2 border-edge text-sm font-bold cursor-pointer transition-[transform,box-shadow,background-color] duration-100 shadow-[3px_3px_0_0_var(--hard)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_0_var(--hard)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-pink hover:text-night",
        destructive: "bg-destructive text-destructive-foreground",
        outline:
          "bg-card text-foreground hover:bg-sun hover:text-night",
        secondary: "bg-sun text-night",
        ghost: "border-transparent shadow-none hover:border-edge hover:bg-accent hover:text-accent-foreground hover:shadow-[2px_2px_0_0_var(--hard)]",
        link: "border-transparent text-primary shadow-none underline underline-offset-4 hover:translate-0 hover:shadow-none hover:text-blue",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-xl px-7 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
