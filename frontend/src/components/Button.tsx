import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  icon?: ReactNode;
}

export function Button({ variant = 'ghost', icon, children, className = '', ...props }: ButtonProps) {
  const styles = {
    primary: 'bg-hunt-gold text-black shadow-glow hover:bg-amber-300',
    ghost: 'border border-white/12 bg-white/[0.04] text-hunt-silver hover:border-hunt-gold/50 hover:bg-hunt-gold/10',
    danger: 'border border-hunt-ember/50 bg-hunt-ember/15 text-red-100 hover:bg-hunt-ember/25'
  };

  return (
    <button
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
