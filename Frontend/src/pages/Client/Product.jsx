import { useParams } from "react-router-dom";

function Product() {
  const { productID } = useParams();

  return (
    <div className="px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800">Product Details</h1>
      <p className="mt-2 text-sm text-gray-500">
        Product ID: {productID || "Not selected"}
      </p>
    </div>
  );
}

export default Product;
