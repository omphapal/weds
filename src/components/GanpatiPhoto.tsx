type Props = {
  variant: 'intro' | 'hero';
  className?: string;
};

/**
 * Ganpati picture, cropped from the owner-supplied photo and shown in a gold temple-arch frame.
 * `/assets/ganpati.webp` is the small file; `/assets/ganpati.png` is the fallback.
 */
export default function GanpatiPhoto({ variant, className = '' }: Props) {
  return (
    <div className={`ganpati-photo gp--${variant} ${className}`.trim()}>
      <div className="gp-frame">
        <picture>
          <source srcSet="/assets/ganpati.webp" type="image/webp" />
          <img
            src="/assets/ganpati.png"
            width={780}
            height={968}
            decoding="async"
            fetchPriority={variant === 'intro' ? 'high' : 'auto'}
            alt="कमळावर विराजमान श्री गणपती बाप्पा"
            draggable={false}
          />
        </picture>
      </div>
    </div>
  );
}
