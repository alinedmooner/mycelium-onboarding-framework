import * as React from 'react';

/**
 * Primary action control. One ink primary per view; secondary/ghost for the rest; link for inline actions with an arrow.
 * @startingPoint section="Actions" subtitle="Ink, secondary, ghost and link buttons in three sizes" viewport="700x260"
 */
export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement> & React.AnchorHTMLAttributes<HTMLAnchorElement>, "type"> {
  /** primary = ink fill (default); secondary = hairline; ghost = text only; link = inline text, usually with an arrow */
  variant?: "primary" | "secondary" | "ghost" | "link";
  /** 32 / 40 / 48px tall. Default md */
  size?: "sm" | "md" | "lg";
  /** Lucide icon name */
  icon?: string;
  /** Default left. Use right with "arrow-right" for forward actions */
  iconPosition?: "left" | "right";
  /** Swaps the icon for the 16px Loader and disables the button */
  loading?: boolean;
  /** 45% opacity, not-allowed cursor */
  disabled?: boolean;
  /** Stretch to the container */
  fullWidth?: boolean;
  /** Renders an <a> instead of a <button> */
  href?: string;
  /** Default button */
  type?: "button" | "submit" | "reset";
  /** Label in sentence case, verb first: "Start a project", "Send message" */
  children: React.ReactNode;
}
export declare function Button(props: ButtonProps): React.JSX.Element;

/**
 * Square icon-only button. Always pass `label`; it is the accessible name and tooltip.
 */
export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Lucide icon name */
  icon: string;
  /** Required accessible name, e.g. "Close", "Copy link" */
  label: string;
  /** Default ghost */
  variant?: "primary" | "secondary" | "ghost";
  /** 32 / 40 / 48px square. Default md */
  size?: "sm" | "md" | "lg";
  /** Loader */
  loading?: boolean;
  /**  */
  disabled?: boolean;
  /** Render as link */
  href?: string;
  /**  */
  type?: "button" | "submit";
}
export declare function IconButton(props: IconButtonProps): React.JSX.Element;

/**
 * Mark + wordmark lockup. The mark is inline SVG (three dots on a diagonal) and is exact at any size, 16px included; the wordmark is live type — "alined" 900, "labs" 700, lowercase, at the proportions measured from the brand sheet. For static contexts use the files in assets/logo/.
 * @startingPoint section="Brand" subtitle="Lockup, mark and wordmark on both grounds" viewport="700x230"
 */
export interface LogoProps extends React.HTMLAttributes<HTMLElement> {
  /** lockup (default) | mark | wordmark */
  variant?: "lockup" | "mark" | "wordmark";
  /** Mark frame size in px; the dots span 3/4 of it (16 → 12px of dots). Default 32 */
  size?: number;
  /** Wordmark font size in px. Default: 0.73 × size in a lockup, 16 when wordmark-only */
  fontSize?: number;
  /** auto inherits currentColor (follows the theme); force when the logo sits on a known ground */
  on?: "auto" | "light" | "dark";
  /** Renders as a link (usually "/") */
  href?: string;
  /** Mono suffix after the wordmark, e.g. "Design system" */
  small?: string;
}
export declare function Logo(props: LogoProps): React.JSX.Element;

export interface LogoMarkProps extends React.SVGProps<SVGSVGElement> {
  /** Frame size in px. Default 32 */
  size?: number;
  /** true (default): 4-unit frame with half a dot of clear space, as in the brand sheet's icon sizes; false: the 3-unit dots only */
  frame?: boolean;
  /** Fill. Default currentColor */
  color?: string;
}
/** The mark alone, as inline SVG. */
export declare function LogoMark(props: LogoMarkProps): React.JSX.Element;

/**
 * Modal in a portal; Escape and overlay click close it. 8px radius, shadow-lg.
 * @startingPoint section="Feedback" subtitle="Modal dialog with title, body and action footer" viewport="700x320"
 */
export interface DialogProps {
  /** Accessible name of the close button. Default "Close" */
  closeLabel?: string;
  /**  */
  open: boolean;
  /**  */
  onClose: () => void;
  /**  */
  title?: React.ReactNode;
  /** Secondary line under the title */
  description?: React.ReactNode;
  /** 400 / 480 / 720px wide */
  size?: "sm" | "md" | "lg";
  /** Default true */
  closeOnOverlay?: boolean;
  /** × in the corner. Default true */
  showClose?: boolean;
  /** Actions, right-aligned: secondary then primary */
  footer?: React.ReactNode;
  /** Body */
  children?: React.ReactNode;
  /**  */
  className?: string;
}
export declare function Dialog(props: DialogProps): React.JSX.Element | null;

/**
 * The only loading indicator: the mark's three dots lighting in sequence, bottom-left to top-right (1.2s cycle). Same geometry as the logo, any size.
 */
export interface LoaderProps extends React.SVGProps<SVGSVGElement> {
  /** Pixel size (the 4-unit frame). 16 inline in buttons, 24–40 in panels, 64–96 for page-level states. Default 16 */
  size?: number;
  /** Accessible label. Default "Loading" */
  label?: string;
}
export declare function Loader(props: LoaderProps): React.JSX.Element;

/**
 * Inverse-surface notification. Presentational; stack inside <ToastRegion>.
 */
export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the dismiss button. Default "Dismiss" */
  dismissLabel?: string;
  /**  */
  title?: React.ReactNode;
  /**  */
  description?: React.ReactNode;
  /** Picks the icon colour. Default neutral (no icon) */
  tone?: "neutral" | "success" | "warning" | "danger";
  /** Override the tone icon; null hides it */
  icon?: string | null;
  /** Single underlined text action */
  action?: { label: string; onClick: () => void };
  /** Shows × and enables auto-dismiss */
  onDismiss?: () => void;
  /** Auto-dismiss ms, 0 = never. Default 5000 */
  duration?: number;
}
export interface ToastRegionProps {
  /** Corner to stack in. Default bottom-right */
  position?: "bottom-right" | "bottom-left" | "top-right" | "bottom-center";
  children?: React.ReactNode;
  className?: string;
}
export declare function ToastRegion(props: ToastRegionProps): React.JSX.Element;
export declare function Toast(props: ToastProps): React.JSX.Element;

/**
 * Hover/focus label for icon-only controls.
 */
export interface TooltipProps {
  /** Short label, no full stop */
  content: React.ReactNode;
  /** Mono key hint, e.g. "⌘K" */
  shortcut?: string;
  /** Default top */
  placement?: "top" | "bottom" | "left" | "right";
  /** Show delay ms. Default 300 */
  delay?: number;
  /** The trigger (one focusable element) */
  children: React.ReactNode;
  /**  */
  className?: string;
}
export declare function Tooltip(props: TooltipProps): React.JSX.Element;

/**
 * Checkbox with label and optional description.
 */
export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /**  */
  label?: React.ReactNode;
  /** Caption under the label */
  description?: React.ReactNode;
  /** Mixed state (shows a minus) */
  indeterminate?: boolean;
  /**  */
  disabled?: boolean;
}
export declare function Checkbox(props: CheckboxProps): React.JSX.Element;

/**
 * Text field with label, helper and inline error. Set `multiline` for a textarea.
 */
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size" | "prefix"> {
  /** Text shown for optional fields. Default "Optional" */
  optionalLabel?: string;
  /** Sentence-case label, may be a question: "What are you building?" */
  label?: React.ReactNode;
  /** Appends a small "Optional" to the label (required is the default state, never starred) */
  optional?: boolean;
  /** One short sentence under the field */
  helper?: React.ReactNode;
  /** Replaces helper, turns border red, sets aria-invalid */
  error?: React.ReactNode;
  /** 32 / 40 / 48px. Default md */
  size?: "sm" | "md" | "lg";
  /** Icon name or node before the value */
  prefix?: string | React.ReactNode;
  /** Icon name or node after the value (units, shortcut) */
  suffix?: string | React.ReactNode;
  /** Textarea */
  multiline?: boolean;
  /** Textarea rows. Default 3 */
  rows?: number;
  /**  */
  disabled?: boolean;
}
export declare function Input(props: InputProps): React.JSX.Element;

/**
 * Single radio option; group by shared `name`.
 */
export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Group name */
  name: string;
  /**  */
  value: string;
  /**  */
  label?: React.ReactNode;
  /**  */
  description?: React.ReactNode;
  /**  */
  disabled?: boolean;
}
export declare function Radio(props: RadioProps): React.JSX.Element;

/**
 * Native select with system styling and a chevron.
 */
export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /** Text shown for optional fields. Default "Optional" */
  optionalLabel?: string;
  /**  */
  label?: React.ReactNode;
  /**  */
  optional?: boolean;
  /**  */
  helper?: React.ReactNode;
  /**  */
  error?: React.ReactNode;
  /** Default md */
  size?: "sm" | "md" | "lg";
  /** Option list */
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  /** Disabled first option shown when no value is set */
  placeholder?: string;
  /**  */
  disabled?: boolean;
}
export declare function Select(props: SelectProps): React.JSX.Element;

/**
 * Immediate on/off toggle.
 */
export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /**  */
  label?: React.ReactNode;
  /**  */
  description?: React.ReactNode;
  /** 28×16 or 36×20. Default md */
  size?: "sm" | "md";
  /**  */
  disabled?: boolean;
}
export declare function Switch(props: SwitchProps): React.JSX.Element;

/**
 * Lucide line icon at 1.5px stroke in currentColor. Use for every glyph in the UI; never paste raw SVG or use emoji.
 */
export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, "name"> {
  /** Lucide kebab-case icon name, e.g. "arrow-right", "check", "x", "chevron-down", "search", "mail" */
  name: string;
  /** Pixel size; 16 inline with 14px text, 20 with 16px text. Default 16 */
  size?: 12 | 16 | 20 | 24 | 32 | number;
  /** Default 1.5 (the system weight). 2–2.5 only for tiny check/x glyphs */
  strokeWidth?: number;
  /** Accessible name; omit for decorative icons (renders aria-hidden) */
  title?: string;
}
export declare function Icon(props: IconProps): React.JSX.Element;

/**
 * The system's structural device: 1px rule, mono index on the left, title in columns 4–10, optional action on the right. Opens every page section.
 * @startingPoint section="Layout" subtitle="Rule + mono index + headline — the section opener" viewport="700x220"
 */
export interface SectionHeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** Two-digit index, "01" */
  index?: string;
  /** Section name after the separator (·), "Work" */
  label?: string;
  /** 48px headline (36 for size sm, 64 for lg) */
  title?: React.ReactNode;
  /** 18px secondary paragraph, max 60ch */
  description?: React.ReactNode;
  /** Usually a link Button, right-aligned */
  action?: React.ReactNode;
  /**  */
  size?: "sm" | "md" | "lg";
  /** Gray rule instead of ink */
  hairline?: boolean;
  /** Content under the description, inside columns 4–10 */
  children?: React.ReactNode;
}
export declare function SectionHeader(props: SectionHeaderProps): React.JSX.Element;

/**
 * Tab list with underline (default) or segmented style. Controlled or uncontrolled; render the panel yourself.
 */
export interface TabsProps {
  /**  */
  items: Array<{ id: string; label: React.ReactNode; count?: number | string; icon?: string; disabled?: boolean }>;
  /** Controlled current id */
  value?: string;
  /** Initial id when uncontrolled */
  defaultValue?: string;
  /**  */
  onChange?: (id: string) => void;
  /** underline = hairline with ink indicator; segmented = bordered pill group */
  variant?: "underline" | "segmented";
  /**  */
  size?: "sm" | "md";
  /**  */
  ariaLabel?: string;
  /**  */
  className?: string;
  /**  */
  style?: React.CSSProperties;
}
export declare function Tabs(props: TabsProps): React.JSX.Element;

/**
 * Small status label.
 */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Default neutral */
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
  /** soft = tint bg (default); solid = hue fill; outline = hairline */
  variant?: "soft" | "solid" | "outline";
  /** 18 / 22px tall */
  size?: "sm" | "md";
  /** Leading status dot */
  dot?: boolean;
  /** Pulsing dot (implies dot) */
  live?: boolean;
  /** Mono uppercase, for codes and indices */
  mono?: boolean;
  /** 1–2 words */
  children: React.ReactNode;
}
export declare function Badge(props: BadgeProps): React.JSX.Element;

/**
 * White card on the canvas: hairline, 12px radius, no shadow. Interactive cards turn their border ink on hover.
 * @startingPoint section="Surfaces" subtitle="Hairline cards: static, interactive, with media and footer" viewport="700x300"
 */
export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /** Element override (defaults: a with href, button with onClick, else div) */
  as?: keyof React.JSX.IntrinsicElements;
  /** 0 / 16 / 24 / 32px. Default md */
  padding?: "none" | "sm" | "md" | "lg";
  /** Hover border → ink (implied by href/onClick) */
  interactive?: boolean;
  /** No border or radius — for cards inside a bordered grid */
  flush?: boolean;
  /** Whole card becomes a link */
  href?: string;
  /** Image/video/3D at 16:10 above the body */
  media?: React.ReactNode;
  /** Mono uppercase label (client, year, category) */
  eyebrow?: React.ReactNode;
  /** 22px medium */
  title?: React.ReactNode;
  /** 14px secondary */
  description?: React.ReactNode;
  /** Mono footer line pinned to the bottom (dates, roles) */
  meta?: React.ReactNode;
  /** Separate footer row with a hairline above */
  footer?: React.ReactNode;
  /** arrow-up-right in the top-right corner for linked cards */
  arrow?: boolean;
  /** Free content under description */
  children?: React.ReactNode;
}
export declare function Card(props: CardProps): React.JSX.Element;

/**
 * Pill for filters, keywords and removable tokens.
 */
export interface TagProps extends React.HTMLAttributes<HTMLElement> {
  /**  */
  children: React.ReactNode;
  /** Leading Lucide icon */
  icon?: string;
  /** Ink fill (filter active) */
  selected?: boolean;
  /** 24 / 28px */
  size?: "sm" | "md";
  /** Makes it a toggle button */
  onClick?: (e: React.MouseEvent) => void;
  /** Adds the × button */
  onRemove?: (e: React.MouseEvent) => void;
}
export declare function Tag(props: TagProps): React.JSX.Element;
