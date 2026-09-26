// Se vuelve a montar en cada navegación: da un fundido corto entre pantallas.
export default function Plantilla({ children }: { children: React.ReactNode }) {
  return <div className="entrada">{children}</div>;
}
