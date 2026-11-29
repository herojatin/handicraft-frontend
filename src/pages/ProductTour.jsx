
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
} from "lucide-react";

import Footer from "../components/Footer";

// =====================================================
// CONFIGURATION
// =====================================================

const PRODUCTS_PER_PAGE = 12;
const CATEGORIES_PER_PAGE = 12;
const MAX_VISIBLE_PAGES = 5;

// =====================================================
// AUTOMATICALLY IMPORT ALL CATEGORY IMAGES
// =====================================================

// Folder structure:
// src/assets/products/CategoryName/image.jpg

const importedImages = import.meta.glob(
  "../assets/products/**/*.{png,jpg,jpeg,jpe,webp,avif,gif}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

// =====================================================
// HELPERS
// =====================================================

const normalizeText = (value) =>
  String(value ?? "").trim().toLowerCase();

// Convert folder name into readable category name.

const formatCategoryName = (folderName) => {
  return folderName
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// Extract filename without extension.

const getFileName = (path) => {
  const fileName = path.split("/").pop() || "";

  return fileName.replace(/\.[^/.]+$/, "");
};

// =====================================================
// BUILD CATEGORY DATA FROM LOCAL ASSETS
// =====================================================

const buildLocalCategories = () => {
  const categoryMap = new Map();

  Object.entries(importedImages).forEach(
    ([path, imageUrl]) => {
      const normalizedPath = path.replace(/\\/g, "/");

      const pathParts = normalizedPath.split("/");

      const productsIndex = pathParts.indexOf("products");

      if (productsIndex === -1) return;

      // Category folder immediately after products.

      const folderName = pathParts[productsIndex + 1];

      if (!folderName) return;

      const categoryId = normalizeText(folderName);

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          id: categoryId,
          name: formatCategoryName(folderName),
          folderName,
          previewImages: [],
          products: [],
        });
      }

      const category = categoryMap.get(categoryId);

      // Each image becomes one gallery item.

      category.products.push({
        id: normalizedPath,
        galleryImage: imageUrl,
        imageName: getFileName(normalizedPath),
        originalPath: normalizedPath,
      });

      category.previewImages.push(imageUrl);
    }
  );

  // Sort images and categories consistently.

  return Array.from(categoryMap.values())
    .map((category) => {
      const sortedProducts = [...category.products].sort(
        (a, b) =>
          a.originalPath.localeCompare(
            b.originalPath,
            undefined,
            { numeric: true, sensitivity: "base" }
          )
      );

      return {
        ...category,
        products: sortedProducts,
        previewImages: sortedProducts.map(
          (product) => product.galleryImage
        ),
      };
    })
    .filter((category) => category.products.length > 0)
    .sort((a, b) =>
      a.name.localeCompare(
        b.name,
        undefined,
        { numeric: true, sensitivity: "base" }
      )
    );
};

// Build once when the module loads.

const LOCAL_CATEGORIES = buildLocalCategories();

// =====================================================
// IMAGE COMPONENT
// =====================================================

function PreviewImage({
  sources = [],
  alt,
  className = "",
}) {
  const validSources = sources.filter(Boolean);

  const [sourceIndex, setSourceIndex] = useState(0);

  const sourcesKey = validSources.join("|");

  useEffect(() => {
    setSourceIndex(0);
  }, [sourcesKey]);

  const currentSource = validSources[sourceIndex];

  if (!currentSource) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#f1ede8]">
        <span className="text-sm text-gray-400">
          No image available
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSource}
      alt={alt}
      loading="lazy"
      onError={() => {
        setSourceIndex((previous) => previous + 1);
      }}
      className={className}
    />
  );
}

// =====================================================
// PAGINATION COMPONENT
// =====================================================

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}) {
  const visiblePages = useMemo(() => {
    if (totalPages <= MAX_VISIBLE_PAGES) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    let startPage = Math.max(
      1,
      currentPage - Math.floor(MAX_VISIBLE_PAGES / 2)
    );

    if (
      startPage + MAX_VISIBLE_PAGES - 1 >
      totalPages
    ) {
      startPage =
        totalPages - MAX_VISIBLE_PAGES + 1;
    }

    return Array.from(
      { length: MAX_VISIBLE_PAGES },
      (_, index) => startPage + index
    );
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  const pageButtonClass = (page) =>
    `min-w-9 h-9 sm:min-w-10 sm:h-10 px-2
     rounded-md border text-sm font-medium
     transition-colors cursor-pointer ${
       currentPage === page
         ? "bg-[#2b2b2b] text-white border-[#2b2b2b]"
         : "bg-white text-[#2b2b2b] border-gray-300 hover:bg-gray-100"
     }`;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 mt-12"
    >
      {/* PREVIOUS */}

      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-md border border-gray-300 bg-white text-[#2b2b2b] hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft size={18} />
      </button>

      {/* FIRST PAGE */}

      {visiblePages[0] > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className={pageButtonClass(1)}
          >
            1
          </button>

          {visiblePages[0] > 2 && (
            <span className="px-1 text-gray-500">
              ...
            </span>
          )}
        </>
      )}

      {/* PAGE NUMBERS */}

      {visiblePages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={
            currentPage === page ? "page" : undefined
          }
          className={pageButtonClass(page)}
        >
          {page}
        </button>
      ))}

      {/* LAST PAGE */}

      {visiblePages[visiblePages.length - 1] <
        totalPages && (
        <>
          {visiblePages[visiblePages.length - 1] <
            totalPages - 1 && (
            <span className="px-1 text-gray-500">
              ...
            </span>
          )}

          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className={pageButtonClass(totalPages)}
          >
            {totalPages}
          </button>
        </>
      )}

      {/* NEXT */}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-md border border-gray-300 bg-white text-[#2b2b2b] hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

// =====================================================
// CATEGORY CARD
// =====================================================

function CategoryCard({
  category,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left bg-white border border-[#e7e2dc] rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >
      {/* CATEGORY IMAGE */}

      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#f1ede8]">
        <PreviewImage
          sources={category.previewImages}
          alt={category.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* CATEGORY NAME */}

      <div className="px-4 py-5 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-semibold text-[#2b2b2b] group-hover:text-[#5a3e2b] transition-colors">
            {category.name}
          </h3>

          <ArrowRight
            size={19}
            className="shrink-0 text-gray-400 group-hover:text-[#2b2b2b] group-hover:translate-x-1 transition-all"
          />
        </div>
      </div>
    </button>
  );
}

// =====================================================
// MAIN PRODUCT TOUR COMPONENT
// =====================================================

export default function ProductTour() {

  // ===================================================
  // STATES
  // ===================================================

  const [categories] = useState(LOCAL_CATEGORIES);

  const [selectedCategory, setSelectedCategory] =
    useState(null);

  const [categoryPage, setCategoryPage] = useState(1);

  const [productPage, setProductPage] = useState(1);

  const [selectedImageIndex, setSelectedImageIndex] =
    useState(null);

  // ===================================================
  // REFS
  // ===================================================

  const contentRef = useRef(null);

  const closeButtonRef = useRef(null);

  // ===================================================
  // ACTIVE CATEGORY
  // ===================================================

  const activeCategory = useMemo(() => {
    return (
      categories.find(
        (category) => category.id === selectedCategory
      ) ?? null
    );
  }, [categories, selectedCategory]);

  // ===================================================
  // CATEGORY PAGINATION
  // ===================================================

  const totalCategoryPages = Math.ceil(
    categories.length / CATEGORIES_PER_PAGE
  );

  const safeCategoryPage = Math.min(
    Math.max(categoryPage, 1),
    Math.max(totalCategoryPages, 1)
  );

  const categoryStartIndex =
    (safeCategoryPage - 1) * CATEGORIES_PER_PAGE;

  const visibleCategories = categories.slice(
    categoryStartIndex,
    categoryStartIndex + CATEGORIES_PER_PAGE
  );

  // ===================================================
  // PRODUCTS INSIDE SELECTED CATEGORY
  // ===================================================

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return [];

    return activeCategory.products;
  }, [activeCategory]);

  // ===================================================
  // PRODUCT PAGINATION
  // ===================================================

  const totalProductPages = Math.ceil(
    filteredProducts.length / PRODUCTS_PER_PAGE
  );

  const safeProductPage = Math.min(
    Math.max(productPage, 1),
    Math.max(totalProductPages, 1)
  );

  const productStartIndex =
    (safeProductPage - 1) * PRODUCTS_PER_PAGE;

  const productEndIndex = Math.min(
    productStartIndex + PRODUCTS_PER_PAGE,
    filteredProducts.length
  );

  const visibleProducts = filteredProducts.slice(
    productStartIndex,
    productEndIndex
  );

  // ===================================================
  // SCROLL TO CONTENT
  // ===================================================

  const scrollToContent = () => {
    requestAnimationFrame(() => {
      contentRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  // ===================================================
  // CATEGORY NAVIGATION
  // ===================================================

  const openCategory = (categoryId) => {
    setSelectedCategory(categoryId);

    setProductPage(1);

    setSelectedImageIndex(null);

    scrollToContent();
  };

  const backToCategories = () => {
    setSelectedCategory(null);

    setProductPage(1);

    setSelectedImageIndex(null);

    scrollToContent();
  };

  // ===================================================
  // CATEGORY PAGE CHANGE
  // ===================================================

  const changeCategoryPage = (page) => {
    if (
      page < 1 ||
      page > totalCategoryPages ||
      page === safeCategoryPage
    ) {
      return;
    }

    setCategoryPage(page);

    scrollToContent();
  };

  // ===================================================
  // PRODUCT PAGE CHANGE
  // ===================================================

  const changeProductPage = (page) => {
    if (
      page < 1 ||
      page > totalProductPages ||
      page === safeProductPage
    ) {
      return;
    }

    setProductPage(page);

    scrollToContent();
  };

  // ===================================================
  // FULLSCREEN IMAGE VIEWER
  // ===================================================

  const galleryProducts = filteredProducts;

  const openImage = (product) => {
    const index = galleryProducts.findIndex(
      (item) => item.id === product.id
    );

    if (index !== -1) {
      setSelectedImageIndex(index);
    }
  };

  const closeImage = () => {
    setSelectedImageIndex(null);
  };

  const navigateImage = (direction) => {
    setSelectedImageIndex((previousIndex) => {
      if (
        previousIndex === null ||
        galleryProducts.length === 0
      ) {
        return previousIndex;
      }

      return (
        previousIndex +
        direction +
        galleryProducts.length
      ) % galleryProducts.length;
    });
  };

  const selectedImage =
    selectedImageIndex !== null
      ? galleryProducts[selectedImageIndex]
      : null;

  // ===================================================
  // KEYBOARD SUPPORT AND SCROLL LOCK
  // ===================================================

  useEffect(() => {
    if (selectedImageIndex === null) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedImageIndex(null);
      }

      if (event.key === "ArrowRight") {
        setSelectedImageIndex((previous) => {
          if (previous === null) return null;

          return (
            previous + 1 + galleryProducts.length
          ) % galleryProducts.length;
        });
      }

      if (event.key === "ArrowLeft") {
        setSelectedImageIndex((previous) => {
          if (previous === null) return null;

          return (
            previous - 1 + galleryProducts.length
          ) % galleryProducts.length;
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [selectedImageIndex, galleryProducts.length]);

  // ===================================================
  // JSX
  // ===================================================

  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2]">

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="flex-1 w-full pt-36 sm:pt-40 pb-14">

        {/* PAGE HEADING */}

        <section className="text-center px-5 mb-10">

          <p className="text-xs sm:text-sm tracking-[0.35em] text-[#a67c52]">
            OUR COLLECTION
          </p>

          <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-semibold tracking-[0.15em] sm:tracking-[0.2em] text-[#5a3e2b]">
            PRODUCT TOUR
          </h1>

          <div className="w-16 h-[2px] bg-[#a67c52] mx-auto mt-6" />

        </section>

        {/* =================================================
            CONTENT
        ================================================= */}

        <section
          ref={contentRef}
          className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 scroll-mt-28"
        >

          {/* =================================================
              CATEGORY GALLERY
          ================================================= */}

          {selectedCategory === null && (
            <>

              {/* CATEGORY INTRO */}

              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">

                <div>

                  <h2 className="text-xl sm:text-2xl font-semibold text-[#2b2b2b]">
                    Explore Our Collections
                  </h2>

                  <p className="text-sm text-gray-500 mt-2">
                    Select a category to discover
                    our handcrafted products.
                  </p>

                </div>

                <p className="text-xs sm:text-sm text-gray-500">
                  {categories.length} Collections
                </p>

              </div>

              {/* EMPTY CATEGORY LIST */}

              {categories.length === 0 ? (

                <div className="text-center py-20 text-gray-500">
                  No collections available.
                  Please check your products folder.
                </div>

              ) : (

                <>

                  {/* CATEGORY GRID */}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7">

                    {visibleCategories.map((category) => (

                      <CategoryCard
                        key={category.id}
                        category={category}
                        onClick={() =>
                          openCategory(category.id)
                        }
                      />

                    ))}

                  </div>

                  {/* CATEGORY PAGINATION */}

                  <Pagination
                    currentPage={safeCategoryPage}
                    totalPages={totalCategoryPages}
                    onPageChange={changeCategoryPage}
                  />

                </>

              )}

            </>
          )}

          {/* =================================================
              IMAGES INSIDE SELECTED CATEGORY
          ================================================= */}

          {selectedCategory !== null && (

            <>

              {/* BACK BUTTON */}

              <button
                type="button"
                onClick={backToCategories}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2b2b2b] hover:text-[#5a3e2b] transition-colors mb-8 cursor-pointer"
              >

                <ArrowLeft size={18} />

                Back to Collections

              </button>

              {/* CATEGORY HEADING */}

              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">

                <div>

                  <p className="text-xs tracking-[0.2em] uppercase text-gray-500 mb-2">
                    Our Collection
                  </p>

                  <h2 className="text-2xl sm:text-3xl font-semibold text-[#2b2b2b]">
                    {activeCategory?.name || "Products"}
                  </h2>

                </div>

                <p className="text-xs sm:text-sm text-gray-500">
                  {filteredProducts.length} Images
                </p>

              </div>

              {/* EMPTY IMAGE LIST */}

              {filteredProducts.length === 0 ? (

                <div className="text-center py-20 text-gray-500">
                  No images available in this collection.
                </div>

              ) : (

                <>

                  {/* IMAGE GRID */}

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">

                    {visibleProducts.map((product) => (

                      <button
                        key={product.id}
                        type="button"
                        onClick={() => openImage(product)}
                        aria-label="View full-size image"
                        className="group relative aspect-square overflow-hidden rounded-lg bg-white shadow-sm hover:shadow-lg transition-all duration-300 cursor-zoom-in"
                      >

                        <PreviewImage
                          sources={[
                            product.galleryImage,
                          ]}
                          alt={product.imageName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">

                          <ZoomIn
                            size={28}
                            className="text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          />

                        </div>

                      </button>

                    ))}

                  </div>

                  {/* PRODUCT IMAGE PAGINATION */}

                  <Pagination
                    currentPage={safeProductPage}
                    totalPages={totalProductPages}
                    onPageChange={changeProductPage}
                  />

                </>

              )}

            </>

          )}

        </section>

      </main>

      {/* =================================================
          FOOTER
      ================================================= */}

      <Footer />

      {/* =================================================
          FULLSCREEN IMAGE VIEWER
      ================================================= */}

      {selectedImage && (

        <div
          className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Product image preview"
          onClick={closeImage}
        >

          {/* CLOSE BUTTON */}

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeImage}
            aria-label="Close image"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors cursor-pointer"
          >

            <X size={25} />

          </button>

          {/* PREVIOUS IMAGE */}

          {galleryProducts.length > 1 && (

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigateImage(-1);
              }}
              aria-label="Previous image"
              className="absolute left-3 sm:left-8 z-20 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors cursor-pointer"
            >

              <ChevronLeft size={26} />

            </button>

          )}

          {/* FULL IMAGE */}

          <img
            src={selectedImage.galleryImage}
            alt={selectedImage.imageName}
            onClick={(event) =>
              event.stopPropagation()
            }
            className="max-w-full max-h-[85vh] object-contain rounded-sm select-none"
          />

          {/* NEXT IMAGE */}

          {galleryProducts.length > 1 && (

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigateImage(1);
              }}
              aria-label="Next image"
              className="absolute right-3 sm:right-8 z-20 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors cursor-pointer"
            >

              <ChevronRight size={26} />

            </button>

          )}

          {/* IMAGE COUNTER */}

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/70 text-xs tracking-widest">

            {selectedImageIndex + 1} /{" "}
            {galleryProducts.length}

          </div>

        </div>

      )}

    </div>
  );
}
