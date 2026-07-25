const variants = {
  primary: 'bg-forest-500 text-white hover:bg-forest-600',
  secondary: 'bg-white text-ink-900 border border-chalk-300 hover:border-forest-500',
  ghost: 'text-ink-700 hover:text-forest-600',
};

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
