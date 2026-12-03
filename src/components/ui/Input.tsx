import React from 'react';
import { cn } from '@/lib/utils/format';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full rounded-xl border border-forest/20 bg-white px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 transition-colors disabled:bg-stone-100 disabled:cursor-not-allowed',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 transition-colors disabled:bg-stone-100',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'w-full rounded-xl border border-forest/20 bg-white px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 transition-colors',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';
