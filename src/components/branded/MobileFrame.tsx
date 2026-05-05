import type { ReactNode } from 'react';
import { clsx } from 'clsx';

/**
 * Mobile-first viewport wrapper. Lovable apps frequently nest content
 * inside a frame; preserve the pattern here so converted apps land in
 * the same shell.
 */
export function MobileFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx('mx-auto w-full max-w-md min-h-screen bg-background', className)}>
      {children}
    </div>
  );
}
