import * as React from "react"
import { Search, Plus } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AppSelect } from "@/components/app-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

export interface ColumnDef<T> {
  header: React.ReactNode;
  accessorKey?: keyof T | string;
  cell?: (item: T) => React.ReactNode;
  className?: string;
}

export interface AppDataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  onAddClick?: () => void;
  addLabel?: string;
  defaultPerPage?: number;
  className?: string;
}

export function AppDataTable<T>({
  data,
  columns,
  searchPlaceholder = "Cari data...",
  onAddClick,
  addLabel = "Tambah Data",
  defaultPerPage = 10,
  className = "",
}: AppDataTableProps<T>) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [currentPage, setCurrentPage] = React.useState(1)
  const [perPage, setPerPage] = React.useState(defaultPerPage)

  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, perPage])
  const filteredData = React.useMemo(() => {
    if (!searchQuery.trim()) return data;
    
    const searchLower = searchQuery.toLowerCase();
    
    return data.filter(item => {
      const itemValues = Object.values(item as Record<string, unknown>).map(val => String(val).toLowerCase());
      return itemValues.some(val => val.includes(searchLower));
    });
  }, [data, searchQuery]);

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / perPage) || 1;
  
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedData = React.useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * perPage;
    return filteredData.slice(startIndex, startIndex + perPage);
  }, [filteredData, safeCurrentPage, perPage]);

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 || 
        i === totalPages || 
        (i >= safeCurrentPage - 1 && i <= safeCurrentPage + 1)
      ) {
        pages.push(i);
      } else if (i === safeCurrentPage - 2 || i === safeCurrentPage + 2) {
        pages.push('...');
      }
    }
    return pages.filter((item, index, arr) => item !== '...' || arr[index - 1] !== '...');
  };

  return (
    <div className={`flex flex-col space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-sidebar p-3 border border-gray-100 dark:border-sidebar-border rounded-xl shadow-sm">
        <div className="relative flex-1 w-full max-w-2xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
          <Input 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            placeholder={searchPlaceholder} 
            className="pl-10 h-10 w-full bg-transparent border-gray-200 dark:border-sidebar-border focus-visible:ring-1 focus-visible:ring-blue-500 rounded-lg text-sm transition-all"
          />
        </div>
        
        {onAddClick && (
          <Button 
            onClick={onAddClick} 
            className="w-full sm:w-auto h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 shadow-sm shadow-blue-500/20"
          >
            <Plus className="mr-2 h-4 w-4" />
            {addLabel}
          </Button>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-sidebar-border bg-white dark:bg-sidebar overflow-hidden shadow-sm flex-1">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-gray-50/80 dark:bg-sidebar-accent/50 border-b dark:border-sidebar-border">
              <TableRow className="hover:bg-transparent">
                {columns.map((col, index) => (
                  <TableHead 
                    key={`th-${index}`} 
                    className={`h-12 text-xs font-semibold text-gray-600 dark:text-gray-300 ${col.className || ''}`}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIndex) => (
                  <TableRow 
                    key={`row-${rowIndex}`}
                    className="border-b border-gray-100 dark:border-sidebar-border hover:bg-gray-50/50 dark:hover:bg-sidebar-accent transition-colors"
                  >
                    {columns.map((col, colIndex) => {
                      const getContent = () => {
                        if (col.cell) {
                          return col.cell(row);
                        }
                        if (col.accessorKey) {
                          const value = row[col.accessorKey as keyof T];
                          return value !== undefined && value !== null ? String(value) : '-';
                        }
                        return '-';
                      };
                      
                      return (
                        <TableCell 
                          key={`cell-${rowIndex}-${colIndex}`} 
                          className={`py-4 text-sm text-gray-700 dark:text-gray-300 align-middle ${col.className || ''}`}
                        >
                          {getContent()}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                      <Search className="h-8 w-8 mb-2 opacity-20" />
                      <p>Data tidak ditemukan terkait kriteria.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span>Menampilkan</span>
          <div className="w-16">
            <AppSelect 
              type="default"
              value={String(perPage)}
              onChange={(v) => setPerPage(Number(v))}
              options={[
                { label: "5", value: "5" },
                { label: "10", value: "10" },
                { label: "25", value: "25" },
                { label: "50", value: "50" },
                { label: "100", value: "100" },
              ]}
              className="h-8 bg-white dark:bg-sidebar"
            />
          </div>
          <span>data dari {totalItems}</span>
        </div>

        <Pagination className="justify-end flex-1 w-auto mx-0">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (safeCurrentPage > 1) setCurrentPage(safeCurrentPage - 1);
                }}
                className={safeCurrentPage === 1 ? "pointer-events-none opacity-40 select-none" : "hover:bg-gray-100 dark:hover:bg-sidebar-accent"}
              />
            </PaginationItem>

            {getPageNumbers().map((page, idx) => {
              if (page === '...') {
                return (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis className="text-gray-400" />
                  </PaginationItem>
                )
              }

              const isCurrent = page === safeCurrentPage;
              return (
                <PaginationItem key={`page-${page}`}>
                  <PaginationLink 
                    href="#"
                    isActive={isCurrent}
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage(page as number);
                    }}
                    className={
                      isCurrent 
                        ? "bg-blue-600 text-white hover:bg-blue-700 hover:text-white border-transparent shadow-sm" 
                        : "hover:bg-gray-100 dark:hover:bg-sidebar-accent text-gray-600 dark:text-gray-300"
                    }
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              )
            })}

            <PaginationItem>
              <PaginationNext 
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (safeCurrentPage < totalPages) setCurrentPage(safeCurrentPage + 1);
                }}
                className={safeCurrentPage === totalPages ? "pointer-events-none opacity-40 select-none" : "hover:bg-gray-100 dark:hover:bg-sidebar-accent"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

    </div>
  )
}
