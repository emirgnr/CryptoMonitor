export default function HeadBlock({ symbol, priceText }) {
  return (
    <section className="card p-4">
      <div className="flex items-center justify-between">
        <div className="text-left">
          <div className="text-sm text-muted">Sembol</div>
          <div className="text-2xl font-bold mt-1">{symbol}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted">Güncel Fiyat</div>
          <div className="text-3xl font-extrabold leading-none">
            {priceText}
          </div>
        </div>
      </div>
    </section>
  );
}
