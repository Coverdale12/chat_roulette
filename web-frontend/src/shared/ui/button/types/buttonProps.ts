export type ButtonProps = {
  children: string;
  onClick?: () => void;
  href?: string;
  width?: "full";
  target?: "_self" | "_blank" | "_parent" | "_top";
  typeButton?: 'button' | 'submit' | 'reset';
  styleButton?: 'transparent' | 'warning';
  textTransform?: 'uppercase' | 'lowercase';
  size?: "size-1" | "size-2" | "size-3" | "size-4" | "size-5" | "size-6" | "size-7" | "size-8" | "size-9";
  disabled?: boolean;
  className?: string;
}
