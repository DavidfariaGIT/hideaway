"use client";
import ShopNav from "@/components/ShopNav";
import { Suspense, useState } from "react";
import SearchBar from "@/components/SearchBar";
import ShopFilterControls from "@/components/ShopFilterControls";
import { usePathname } from "next/navigation";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const openNav = () => {
    setIsOpen((prevOpen) => !prevOpen);
  };

  return (
    <main className="relative pb-10">
      <div className="fixed bottom-15 left-0 right-0 z-10">
        <Suspense fallback={null}>
          <SearchBar />
        </Suspense>
      </div>
      <Suspense
        fallback={
          <div className="grid grid-cols-[auto_auto] col-auto">{children}</div>
        }
      >
        <ShopRouteContent
          isOpen={isOpen}
          openNav={openNav}
        >
          {children}
        </ShopRouteContent>
      </Suspense>
    </main>
  );
}

function ShopRouteContent({
  children,
  isOpen,
  openNav,
}: {
  children: React.ReactNode;
  isOpen: boolean;
  openNav: () => void;
}) {
  const pathname = usePathname();
  const lastPathSegment = pathname.split("/").pop() ?? "";
  const isProductDetailPage = /^\d+$/.test(lastPathSegment);

  return (
    <>
      {!isProductDetailPage && (
        <button
          onClick={openNav}
          className="m-auto block mt-20 bg-gray-200 text-gray-500 py-2 px-4 rounded-full cursor-pointer"
        >
          Find what you&apos;re looking for
        </button>
      )}
      {!isProductDetailPage && <ShopNav isOpen={isOpen} />}
      <div className="grid grid-cols-[auto_auto] col-auto">
        {!isProductDetailPage && (
          <div>
            <Suspense fallback={<p>loading filter controls..</p>}>
              <ShopFilterControls />
            </Suspense>
          </div>
        )}
        {children}
      </div>
    </>
  );
}
