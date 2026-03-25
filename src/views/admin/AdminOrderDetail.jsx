import { useCallback, useEffect, useState } from "react";
import api from "../../api/axiosInstance";
import { currency } from "../../utils/filter";
import useMessage from "../../hooks/useMessage";
import { useParams } from "react-router";

export default function AdminOrderDetail() {
  const [order, setOrder] = useState({});
  const [apiData, setApiData] = useState({});
  const { showError, showSuccess } = useMessage();
  const { id } = useParams();
  
  const getOrderDetail = useCallback(async () => {
    try {
      const res = await api.getOrders();
      // 用 find() 直接取得單一物件，而不是陣列
      const orderDetail = res.data.orders.find((item) => item.id === id);

      if (orderDetail) {
        // 先處理資料邏輯，把 products 物件轉成陣列
        const formattedDetail = {
          ...orderDetail,
          products: Object.values(orderDetail.products || {}),
        };

        // 更新本地狀態
        //copy一份，好用來API使用
        setApiData({ ...orderDetail });
        setOrder(formattedDetail);

        // 修正重點：使用 Promise.resolve().then 或 setTimeout
        // 將「全域狀態更新」推遲到下一個 Tick，避開同步渲染警告
        Promise.resolve().then(() => {
          showSuccess("成功取得訂單");
        });
      } else {
        Promise.resolve().then(() => {
          showError("找不到該訂單");
        });
      }
    } catch (error) {
      Promise.resolve().then(() => {
        showError(`取得訂單失敗，${error.message || error}`);
      });
    }
  }, [id, showError, showSuccess]);

  async function updateOrder(productId, e) {
    const newQty = parseInt(e.target.value);

    // 更新本地顯示並同時計算該筆商品的小計
    let itemFinal = 0;
    const updatedProducts = order.products.map((item) => {
      if (item.id === productId) {
        itemFinal = item.product.price * newQty;
        return {
          ...item,
          qty: newQty,
          final_total: itemFinal,
        };
      }
      return item;
    });

    // 計算新的總計
    const newTotal = updatedProducts.reduce(
      (sum, item) => sum + item.final_total,
      0,
    );

    setOrder({
      ...order,
      products: updatedProducts,
      total: newTotal,
    });

    // 準備 API 資料，包含新的 totals 和變更品項小計
    const data = {
      ...apiData,
      products: {
        ...apiData.products,
        [productId]: {
          ...apiData.products[productId],
          qty: newQty,
          final_total: itemFinal, // 只更新這一筆的小計
        },
      },
      total: newTotal,
    };
    console.log("payload", data);
    try {
      await api.updateOrder(id, data);
      showSuccess("成功更新訂單");
      // 重新取得詳細資料，保證 state 與後端一致
      getOrderDetail();
    } catch (error) {
      showError(`更新訂單失敗，${error}`);
      getOrderDetail(); // 失敗時重新取得資料
    }
  }
  useEffect(() => {
    getOrderDetail();
  }, [getOrderDetail]);

  return (
    <div className="container">
      <h2>訂單詳情</h2>
      <div className="mt-4 mb-4">
        <div className="row">
          <div className="col-md-6">
            <h5>客戶資訊</h5>
            <p>
              <strong>姓名：</strong>
              {order.user?.name}
            </p>
            <p>
              <strong>電話：</strong>
              {order.user?.tel}
            </p>
            <p>
              <strong>地址：</strong>
              {order.user?.address}
            </p>
          </div>
          <div className="col-md-6">
            <h5>訂單資訊</h5>
            <p>
              <strong>訂單編號：</strong>
              {order.id}
            </p>
            <p>
              <strong>建立日期：</strong>
              {order.create_at}
            </p>
            <p>
              <strong>訂單狀態：</strong>
              {order.is_paid ? "客戶已完成付款" : "尚未付款"}
            </p>
            <p>
              <strong>客戶留言：</strong>
              {order.message ? order.message : "無"}
            </p>
          </div>
        </div>
      </div>

      <h5>訂單商品</h5>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">品名</th>
            <th scope="col">單價</th>
            <th scope="col">數量</th>
            <th scope="col">小計</th>
          </tr>
        </thead>
        <tbody>
          {order.products?.map((item) => (
            <tr key={item.id}>
              <th scope="row">{item.product.title}</th>
              <td>{currency(item.product.price)}</td>
              <td>
                <input
                  type="number"
                  value={item.qty}
                  className="text-end"
                  onChange={(e) => updateOrder(item.id, e)}
                />
              </td>
              <td className="text-end">{currency(item.final_total)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="text-end" colSpan="3">
              <strong>總計</strong>
            </td>
            <td className="text-end">
              <strong>{currency(order.total)}</strong>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
