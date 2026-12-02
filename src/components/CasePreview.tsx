function Banknote({ code, sign, label }: { code: string; sign: string; label: string }) {
  return (
    <span className="case-banknote">
      <span className="case-note-type" lang="en">{code}</span>
      <span className="case-note-value">{label}</span>
      <span className="case-note-seal"><span>{sign}</span></span>
    </span>
  );
}

function Parcel() {
  return (
    <span className="case-parcel">
      <i className="case-parcel-top" />
      <i className="case-parcel-front" />
      <i className="case-parcel-side" />
      <i className="case-parcel-tape" />
    </span>
  );
}

export function CasePreview({ slug, decorative = false }: { slug: string; decorative?: boolean }) {
  const purchase = slug === '1688-direct-purchase';
  if (!purchase && slug !== 'delivery-logistics') return null;

  return (
    <span className={`case-preview case-preview--${purchase ? 'purchase' : 'delivery'}`}
      role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : purchase
        ? '위안화 상품값을 달러 충전액으로 환산하는 과정'
        : '입고 오류가 없고 트래킹번호가 같은 두 상품을 합배송으로 함께 옮기는 과정'}>
      {purchase ? (
        <span className="case-preview-art" aria-hidden="true">
          <Banknote code="CNY" sign="¥" label="상품값" />
          <Banknote code="USD" sign="$" label="충전액" />
        </span>
      ) : (
        <span className="case-preview-art" aria-hidden="true">
          <Parcel />
          <Parcel />
          <span className="case-waybill">
            <span className="case-waybill-type">합배송</span>
            <span className="case-waybill-code" />
            <span className="case-waybill-tracking">같은 트래킹번호</span>
          </span>
        </span>
      )}
    </span>
  );
}
