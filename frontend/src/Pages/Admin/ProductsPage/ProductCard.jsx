import { LuEllipsisVertical } from 'react-icons/lu';

const ProductCard = ({ products, openControl }) => {
  return products.map((product) => (
    <div
      key={product?.id}
      className="w-64 bg-card border border-line text-ink rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col justify-between gap-3"
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted bg-page border border-line px-2 py-0.5 rounded-full truncate">
            {product?.categoryName}
          </span>
          <button
            type="button"
            onClick={() => {
              openControl(product);
            }}
            aria-label="Edit product"
            className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
          >
            <LuEllipsisVertical className="text-base" />
          </button>
        </div>

        <h2 className="text-base font-bold text-ink pt-1 line-clamp-1">{product?.name}</h2>
        <p className="text-sm text-muted line-clamp-2">{product?.description}</p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-line">
        <p className="text-base font-bold text-ink">₹{product?.price}</p>
        <p
          className={`text-xs font-medium ${
            product?.stock < 25 ? 'text-red-600' : 'text-emerald-600'
          }`}
        >
          {product?.stock} in stock
        </p>
      </div>
    </div>
  ));
};

export default ProductCard;
