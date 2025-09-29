import React, { useState, useEffect } from "react";
import { Search, Plus, Filter, Upload, Download } from "lucide-react";
import { productService } from "../services/adminApi.js";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    display: "",
    tag: "",
    category: ""
  });


  // Fetch products
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await productService.getProducts({
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...filters,
      });

      setProducts(response.items || []);
      console.log("API products:", response.items);
      setPagination({
        page: response.pagination?.currentPage || 1,
        pageSize: response.pagination?.pageSize || 20,
        totalItems: response.pagination?.totalItems || 0,
        totalPages: response.pagination?.totalPages || 0,
      });
    } catch (error) {
      console.error("Load products error:", error);
      setError("Không thể tải danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [pagination.page, filters]);

  // Chọn tất cả checkbox
  const toggleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map((p) => p.id));
    }
  };

  // Chọn 1 sản phẩm
  const toggleSelectProduct = (id) => {
    if (selectedProducts.includes(id)) {
      setSelectedProducts(selectedProducts.filter((pid) => pid !== id));
    } else {
      setSelectedProducts([...selectedProducts, id]);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <h1 className="page-title">Sản phẩm</h1>
          <div className="flex items-center gap-3">
            <button className="btn btn-outline">
              <Download size={16} />
              Xuất danh sách
            </button>
            <button className="btn btn-outline">
              <Upload size={16} />
              Nhập danh sách
            </button>
            <button className="btn btn-primary">
              <Plus size={16} />
              Thêm sản phẩm
            </button>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Danh sách sản phẩm</h3>
          <div className="text-sm text-gray-500">
            {pagination.totalItems} sản phẩm
          </div>
        </div>
        <div className="card-content p-0">
          {/* Thanh công cụ */}
          <div className="grid grid-cols-1 md:grid-cols-8 gap-1">
            <div className="form-group">
              <button className="form-input h-[38px] flex items-center gap-1">
                <Filter size={16} /> Lọc sản phẩm
              </button>
            </div>
            <div className="form-group">
              <select
                value={filters.display}
                onChange={(e) =>
                  setFilters({ ...filters, display: e.target.value })
                }
                className="form-input"
              >
                <option>Hiển thị</option>
                <option>20 sản phẩm/trang</option>
                <option>50 sản phẩm/trang</option>
              </select>
            </div>
            <div className="form-group">
              <select
                value={filters.tag}
                onChange={(e) =>
                  setFilters({ ...filters, tag: e.target.value })
                }
                className="form-input"
              >
                <option>Tag sản phẩm</option>
                <option>Mới</option>
                <option>Bán chạy</option>
              </select>
            </div>
            <div className="form-group">
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                className="form-input"
              >
                <option>Danh mục</option>
                <option>Đồ ăn</option>
                <option>Mỹ phẩm</option>
              </select>
            </div>
            <div className="form-group md:col-span-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="form-input pl-10"
                />
              </div>
            </div>
            <div className="form-group">
              <button className="form-input h-[38px] flex items-center gap-1">Lưu bộ lọc</button>
            </div>

          </div>

          {/* Bảng sản phẩm */}
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={
                        products.length > 0 &&
                        selectedProducts.length === products.length
                      }
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th></th>
                  <th>Sản phẩm</th>
                  <th>Kho</th>
                  <th>Loại</th>
                  <th>Nhà cung cấp</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center">
                      <div className="spinner mx-auto mb-4"></div>
                      <p className="text-gray-600">Đang tải dữ liệu...</p>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center">
                      <div className="text-red-500 text-lg mb-2">❌ Lỗi tải dữ liệu</div>
                      <p className="text-gray-600 mb-4">{error}</p>
                      <button onClick={loadProducts} className="btn btn-primary">
                        Thử lại
                      </button>
                    </td>
                  </tr>
                ) : products.length > 0 ? (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={selectedProducts.includes(product.id)}
                          onChange={() => toggleSelectProduct(product.id)}
                        />
                      </td>
                      <td className="p-3">
                        <img
                          src={product.mainImage || "/no-image.png"}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded"
                        />
                      </td>
                      <td className="p-3">
                        <span className="text-blue-600 cursor-pointer">{product.name}</span>
                      </td>
                      <td className="p-3">
                        {product.stock || "0"} sản phẩm của 1 loại
                      </td>
                      <td className="p-3 ">{product.category?.name || "-"}</td>
                      <td className="p-3 ">{product.supplier || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="p-4 text-center">
                      Không tìm thấy sản phẩm
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminProducts;
