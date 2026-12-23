import { Empty, Go } from "@/commerce/ui/Parts";
export default function NotFound() {
  return (
    <div className="ht-wrap ht-section">
      <Empty title="We couldn’t find this page">
        <p>Check the link or browse the current Heltron range.</p>
        <Go href="/products">Explore products</Go>
      </Empty>
    </div>
  );
}
