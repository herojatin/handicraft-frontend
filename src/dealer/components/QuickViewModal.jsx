
import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import axios from "axios";
import BASE_URL from "../../config/api";

// =====================================================
// HELPERS
// =====================================================

const getDisplayNames = (value) => {
  if (value == null || value === "") return [];

  if (Array.isArray(value)) {
    return value.flatMap(getDisplayNames);
  }

  if (typeof value === "object") {
    const name =
      value.name ??
      value.title ??
      value.subcategory ??
      value.subCategory ??
      value.category;

    return name ? getDisplayNames(name) : [];
  }

  return [String(value).trim()].filter(Boolean);
};

// =====================================================
// QUICK VIEW MODAL
// =====================================================

const QuickViewModal = ({
  product,
  onClose,
  onAddToCart,
  products = [],
  storedSubCategories = [],
  onProductChange,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [comment, setComment] = useState("");
  const [showQuestionBox, setShowQuestionBox] = useState(false);
  const [sendingQuestion, setSendingQuestion] = useState(false);

  // Reset modal state when product changes
  useEffect(() => {
    setQuantity(1);
    setComment("");
    setShowQuestionBox(false);
  }, [product?._id]);

  // =====================================================
  // PRODUCT NAVIGATION
  // =====================================================

  const currentProductIndex = product
    ? products.findIndex(
        (item) => String(item._id) === String(product._id)
      )
    : -1;

  const hasProductNavigation =
    Array.isArray(products) &&
    products.length > 1 &&
    currentProductIndex !== -1 &&
    typeof onProductChange === "function";

  const showPreviousProduct = useCallback(() => {
    if (!hasProductNavigation) return;

    const previousIndex =
      currentProductIndex === 0
        ? products.length - 1
        : currentProductIndex - 1;

    onProductChange(products[previousIndex]);
  }, [
    hasProductNavigation,
    currentProductIndex,
    products,
    onProductChange,
  ]);

  const showNextProduct = useCallback(() => {
    if (!hasProductNavigation) return;

    const nextIndex =
      currentProductIndex === products.length - 1
        ? 0
        : currentProductIndex + 1;

    onProductChange(products[nextIndex]);
  }, [
    hasProductNavigation,
    currentProductIndex,
    products,
    onProductChange,
  ]);

  // Keyboard navigation
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }

      if (
        event.key === "ArrowLeft" &&
        hasProductNavigation
      ) {
        showPreviousProduct();
      }

      if (
        event.key === "ArrowRight" &&
        hasProductNavigation
      ) {
        showNextProduct();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    product,
    onClose,
    hasProductNavigation,
    showPreviousProduct,
    showNextProduct,
  ]);

  if (!product) return null;

  // =====================================================
  // CATEGORY
  // =====================================================

  const categoryNames = getDisplayNames(product.category);

  // =====================================================
  // SUBCATEGORY LOOKUP
  // Matches product.subcategory_serial_id with
  // subcategory.subcategory_serial_id
  // =====================================================

  const flatStoredSubCategories = Array.isArray(storedSubCategories)
    ? storedSubCategories.flatMap((item) =>
        Array.isArray(item?.subcategories)
          ? item.subcategories
          : [item]
      )
    : [];

  const subCategoryNames = [
    ...new Set(
      flatStoredSubCategories
        .filter(
          (sub) =>
            sub?.subcategory_serial_id != null &&
            Number(sub.subcategory_serial_id) ===
              Number(product.subcategory_serial_id)
        )
        .map((sub) => sub.subcategory)
        .filter(Boolean)
    ),
  ];

  // =====================================================
  // ADD TO CART
  // =====================================================

  const handleCart = () => {
    const finalQuantity =
      quantity === "" || Number(quantity) < 1
        ? 1
        : Number(quantity);

    onAddToCart({
      ...product,
      quantity: finalQuantity,
      comment: comment.trim(),
    });

    onClose();
  };

  // =====================================================
  // ASK QUESTION
  // =====================================================

  const handleSendQuestion = async () => {
    const question = comment.trim();

    if (!question) {
      alert("Please enter your question.");
      return;
    }

    if (!product?._id) {
      alert("Product information is missing.");
      return;
    }

    try {
      setSendingQuestion(true);

      const storedDealer = localStorage.getItem("dealer");
      let dealer = null;

      if (storedDealer) {
        try {
          dealer = JSON.parse(storedDealer);
        } catch (error) {
          console.error(
            "Unable to parse dealer information:",
            error
          );
        }
      }

      const dealerName = dealer
        ? `${dealer.firstName || ""} ${dealer.lastName || ""}`.trim()
        : "";

      const productImage = product.images?.[0] || "";

      const response = await axios.post(
        `${BASE_URL}/api/faqs`,
        {
          productId: product._id,
          productCode: product.productCode || "",
          productName:
            product.description?.trim() ||
            product.productCode ||
            "",
          productImage,
          dealer: dealer?._id || dealer?.id || null,
          dealerName,
          dealerEmail: dealer?.email || "",
          dealerCompany:
            dealer?.companyName || dealer?.company || "",
          question,
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Unable to submit your question."
        );
      }

      alert(
        response.data?.message ||
          "Your question has been sent to the admin."
      );

      setComment("");
      setShowQuestionBox(false);
    } catch (error) {
      console.error(
        "Error sending question:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to send your question. Please try again."
      );
    } finally {
      setSendingQuestion(false);
    }
  };

  // =====================================================
  // CM TO INCHES & CBM
  // =====================================================

  const convertToInch = (value) => {
    if (value === undefined || value === null || value === "") {
      return "-";
    }

    const number = Number(value);

    return Number.isFinite(number)
      ? (number / 2.54).toFixed(2)
      : "-";
  };

  const calculateCBM = (length, width, height) => {
    if (
      length == null ||
      length === "" ||
      width == null ||
      width === "" ||
      height == null ||
      height === ""
    ) {
      return "-";
    }

    const l = Number(length);
    const w = Number(width);
    const h = Number(height);

    if (
      !Number.isFinite(l) ||
      !Number.isFinite(w) ||
      !Number.isFinite(h) ||
      l <= 0 ||
      w <= 0 ||
      h <= 0
    ) {
      return "-";
    }

    return ((l * w * h) / 1000000).toFixed(4);
  };

  const productSizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : product.length != null ||
          product.width != null ||
          product.height != null
        ? [
            {
              length: product.length,
              width: product.width,
              height: product.height,
            },
          ]
        : [];

  const displayValue = (value) =>
    value !== undefined && value !== null && value !== ""
      ? value
      : "-";

  // =====================================================
  // IMAGE URL
  // =====================================================

  const imageUrl = (image) => {
    if (!image) return "/no-image.png";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `${BASE_URL}/uploads/${image.replace(
      /^\/?uploads\//,
      ""
    )}`;
  };

  // =====================================================
  // NAVIGATION ARROWS PORTAL
  // =====================================================

  const arrowsPortal =
    hasProductNavigation && typeof document !== "undefined"
      ? createPortal(
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPreviousProduct();
              }}
              aria-label="Previous product"
              className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-300 shadow-2xl text-gray-800 hover:bg-[#b18152] hover:text-white transition cursor-pointer"
              style={{ zIndex: 10001 }}
            >
              <ChevronLeft size={28} />
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNextProduct();
              }}
              aria-label="Next product"
              className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-300 shadow-2xl text-gray-800 hover:bg-[#b18152] hover:text-white transition cursor-pointer"
              style={{ zIndex: 10001 }}
            >
              <ChevronRight size={28} />
            </button>
          </>,
          document.body
        )
      : null;

  // =====================================================
  // UI
  // =====================================================

  return (
    <>
      {arrowsPortal}

      <div
        className="fixed inset-0 z-[9998] bg-black/60 flex items-center justify-center p-3 sm:p-6 lg:px-20"
        onClick={onClose}
      >
        <div
          className="relative bg-white rounded-xl w-full max-w-6xl max-h-[92vh] overflow-y-auto shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="sticky top-4 float-right mr-4 mt-4 z-[110] w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-gray-300 text-gray-700 shadow-sm hover:bg-[#b18152] hover:text-white transition"
          >
            <X size={21} />
          </button>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 p-6 sm:p-8 lg:p-10 clear-both">

            {/* LEFT: PRODUCT IMAGE */}

            <div className="lg:sticky lg:top-6 self-start">
              <img
                src={
                  product.images?.length
                    ? imageUrl(product.images[0])
                    : "/no-image.png"
                }
                alt={product.productCode || "Product"}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = "/no-image.png";
                }}
                className="w-full h-[360px] sm:h-[440px] lg:h-[540px] object-contain rounded-lg border bg-gray-50"
              />
            </div>

            {/* RIGHT: PRODUCT DETAILS */}

            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-4 pr-12">
                {product.description?.trim() ||
                  product.productCode ||
                  "Product"}
              </h1>

              <p className="text-sm text-gray-500 mb-5">
                Product Code: {product.productCode || "N/A"}
              </p>

              {/* PRODUCT INFORMATION */}

              <div className="space-y-3 text-base sm:text-lg border-b pb-6">
                <p>
                  <strong>Category:</strong>{" "}
                  {categoryNames.join(", ") || "-"}
                </p>

                <div>
                  <strong>Sub Categories:</strong>

                  {subCategoryNames.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {subCategoryNames.map((name, index) => (
                        <span
                          key={`${name}-${index}`}
                          className="inline-flex items-center bg-[#f7f1e9] text-[#795637] border border-[#e8d8c5] px-3 py-1 rounded-full text-sm"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="ml-2 text-gray-500">
                      -
                    </span>
                  )}
                </div>

                <p>
                  <strong>Available Quantity:</strong>{" "}
                  {displayValue(product.quantity)}
                </p>
              </div>

              {/* PRODUCT SIZES */}

              <div className="mt-7">
                <h2 className="text-2xl font-semibold mb-4">
                  Product Sizes
                </h2>

                {productSizes.length > 0 ? (
                  <div className="space-y-5">
                    {productSizes.map((size, index) => (
                      <div
                        key={size._id || index}
                        className="border rounded-lg p-5 bg-gray-50"
                      >
                        <p className="font-semibold mb-4">
                          Size {index + 1}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <h4 className="font-semibold mb-2">
                              Dimensions (CM)
                            </h4>

                            <p>
                              Length: {displayValue(size.length)} cm
                            </p>
                            <p>
                              Width: {displayValue(size.width)} cm
                            </p>
                            <p>
                              Height: {displayValue(size.height)} cm
                            </p>
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">
                              Dimensions (Inches)
                            </h4>

                            <p>
                              Length: {convertToInch(size.length)} in
                            </p>
                            <p>
                              Width: {convertToInch(size.width)} in
                            </p>
                            <p>
                              Height: {convertToInch(size.height)} in
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 bg-white border rounded-lg p-4">
                          <div className="flex items-center justify-between gap-3">
                            <strong className="text-gray-800">
                              Volume (CBM)
                            </strong>

                            <span className="text-lg font-bold text-[#8b603b]">
                              {calculateCBM(
                                size.length,
                                size.width,
                                size.height
                              )} m³
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 border rounded-lg p-4 bg-gray-50">
                    No size information available.
                  </p>
                )}
              </div>

              {/* QUANTITY */}

              <div className="mt-7">
                <label className="block font-semibold mb-3 text-lg">
                  Enter Quantity
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={quantity}
                  onChange={(event) => {
                    const value = event.target.value;

                    if (value === "") {
                      setQuantity("");
                    } else if (
                      Number.isInteger(Number(value)) &&
                      Number(value) >= 1
                    ) {
                      setQuantity(Number(value));
                    }
                  }}
                  onBlur={() => {
                    if (quantity === "" || Number(quantity) < 1) {
                      setQuantity(1);
                    }
                  }}
                  className="w-28 h-12 border rounded-lg text-center text-lg outline-none focus:ring-2 focus:ring-[#b18152]"
                />
              </div>

              {/* ASK A QUESTION */}

              <div className="mt-8 border-t pt-7">
                <h3 className="text-xl font-semibold mb-3">
                  Need More Information?
                </h3>

                <p className="text-gray-500 mb-4">
                  Have a question about this product? Send it directly to our team.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowQuestionBox((prev) => !prev)
                  }
                  className="bg-[#c79a63] hover:bg-[#a97b48] text-white px-6 py-3 rounded-md font-semibold transition"
                >
                  {showQuestionBox
                    ? "Hide Question Box"
                    : "Ask a Question"}
                </button>

                {showQuestionBox && (
                  <div className="mt-4">
                    <textarea
                      rows={5}
                      value={comment}
                      onChange={(event) =>
                        setComment(event.target.value)
                      }
                      placeholder="Write your question about this product..."
                      className="w-full border rounded-lg p-4 resize-none outline-none focus:ring-2 focus:ring-[#c79a63]"
                    />

                    <button
                      type="button"
                      onClick={handleSendQuestion}
                      disabled={!comment.trim() || sendingQuestion}
                      className="mt-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-md font-semibold transition"
                    >
                      {sendingQuestion
                        ? "Sending..."
                        : "Send Question to Admin"}
                    </button>
                  </div>
                )}
              </div>

              {/* ADD TO CART */}

              <div className="mt-8 pb-4">
                <button
                  type="button"
                  onClick={handleCart}
                  className="w-full sm:w-auto bg-[#b18152] hover:bg-[#94663c] text-white px-10 py-3 rounded-lg font-semibold transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuickViewModal;
