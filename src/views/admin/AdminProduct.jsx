import { useCallback, useEffect, useState } from "react";
import api from "../../api/axiosInstance";
import ProductsTable from "../../components/ProductsTable";
import useMessage from "../../hooks/useMessage";

export default function AdminProduct() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  // const [tempProduct, setTempProduct] = useState(null);
  // const [tempImgUrl, setTempImgUrl] = useState(null);
  const { showError, showSuccess } = useMessage();

  const getProducts = useCallback(
    async (page = 1) => {
      try {
        const res = await api.getProducts(page);
        const { products, pagination } = res.data;

        // 更新本地元件狀態
        setProducts(products);
        setPagination(pagination);

        // 2. 確保顯示訊息不會干擾渲染週期
        Promise.resolve().then(() => {
          showSuccess("取得成功");
        });
      } catch (error) {
        alert(error.response);
        const msg = error.response?.data?.message || "取得失敗";
        Promise.resolve().then(() => {
          showError(msg);
        });
      }
    },
    [showSuccess, showError],
  );
  const deleteProduct = async (id) => {
    try {
      const res = await api.deleteProduct(id);
      // dispatch(createAsyncMessage(res.data));
      showSuccess(res.data.message);
      await getProducts();
    } catch (error) {
      alert(error.response?.data?.message);
      showError(error.response.data.message);
    }
  };

  const handleDeleteProduct = async (product, closeModal) => {
    try {
      await deleteProduct(product.id);
      closeModal(); // ⭐ 成功後關 modal
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  useEffect(() => {
    const init = async () => {
      await getProducts();
    };
    init();
  }, [getProducts]);
  return (
    <div className="container">
      <div className="row mt-5">
        <ProductsTable
          products={products}
          pagination={pagination}
          getProducts={getProducts}
          // onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          // onSelectProduct={(product) => {
          //   setTempProduct(product);
          //   setTempImgUrl(product.imageUrl);
          // }}
        />
        {/* <ProductDetail
          products={products}
          product={tempProduct}
          tempImgUrl={tempImgUrl}
          setTempImgUrl={setTempImgUrl}
        /> */}
      </div>
    </div>
  );
}
