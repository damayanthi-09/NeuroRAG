
function Badge({ children, color = 'cyan' }) {
  const colors = {
    cyan: 'bg-cyan-100 text-cyan-800',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800',
  }

  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${colors[color] || colors.cyan}`}>
      {children}
    </span>
  )
}

export default Badge
