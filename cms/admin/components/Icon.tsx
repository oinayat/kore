import { KoreSymbol } from "@/components/brand/marks";

export default function Icon() {
  return (
    <span
      style={{
        display: "block",
        width: 24,
        height: 24,
        flexShrink: 0,
        position: "relative",
        left: "-3px",
        top: "1px",
      }}
    >
      <KoreSymbol tone="duo-light" className="w-full h-full" title="Kore" />
    </span>
  );
}
