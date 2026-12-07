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

export function CasePreview({ slug }: { slug: string }) {
  const purchase = slug === '1688-direct-purchase';
  if (!purchase && slug !== 'delivery-logistics') return null;

  return (
    <span className={`case-preview case-preview--${purchase ? 'purchase' : 'delivery'}`} aria-hidden="true">
      {purchase ? (
        <span className="case-preview-art" aria-hidden="true">
          <span className="case-purchase-screen">
            <span className="case-purchase-header">
              <strong>1688</strong>
              <span>직접구매</span>
              <span className="case-purchase-search" />
            </span>
            <span className="case-purchase-product">
              <span className="case-purchase-photo">
                <span className="case-purchase-bag" />
              </span>
              <span className="case-purchase-options">
                <span>옵션 선택</span>
                <span className="case-purchase-swatches"><i /><i /><i /></span>
                <span className="case-purchase-cart">장바구니</span>
              </span>
            </span>
          </span>
        </span>
      ) : (
        <span className="case-preview-art" aria-hidden="true">
          <Parcel />
          <Parcel />
          <span className="case-waybill">
            <span className="case-waybill-type">합배송</span>
            <span className="case-waybill-code" />
          </span>
        </span>
      )}
    </span>
  );
}
