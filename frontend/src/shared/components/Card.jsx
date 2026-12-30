export default function Card({ as: Element = 'div', className = '', children, ...props }) {
  return (
    <Element className={`dash-card ${className}`.trim()} {...props}>
      {children}
    </Element>
  )
}
