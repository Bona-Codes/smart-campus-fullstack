export default function PageHeader({ title, children }) {
  return <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold capitalize">{title}</h1>{children}</div>
}
