"use client";

import { LabLayout } from "@/components/layouts/LabLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { labService } from "@/services/lab.service";
import type { PendingLabRecord, PendingLabRequest } from "@/types";
import {
  FlaskConical,
  Search,
  Loader2,
  Clock,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  X,
  Stethoscope,
  ClipboardList,
  Activity,
  Phone,
  ChevronRight,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";

export default function TestQueuePage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const {
    data: apiData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["lab-records", statusFilter],
    queryFn: () =>
      statusFilter === "ALL"
        ? labService.getAllTests()
        : labService.getPending(statusFilter),
  });

  // Robustly extract the PendingLabRecord[] from whatever shape the API returns
  const allRecords: PendingLabRecord[] = useMemo(() => {
    if (!apiData) return [];
    if (Array.isArray(apiData)) return apiData;
    if (Array.isArray(apiData.data)) return apiData.data;
    if (apiData.data && Array.isArray(apiData.data.data))
      return apiData.data.data;
    if (Array.isArray(apiData.records)) return apiData.records;
    if (Array.isArray(apiData.labRecords)) return apiData.labRecords;
    if (Array.isArray(apiData.pendingRecords)) return apiData.pendingRecords;
    return [];
  }, [apiData]);

  // Filter records by search only (status filtering is now server-side)
  const filteredRecords = useMemo(() => {
    let list = allRecords;

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.patient.name.toLowerCase().includes(q) ||
          r.doctor.name.toLowerCase().includes(q) ||
          r.patient.phone?.toLowerCase().includes(q) ||
          r.labRequests.some((lr) => lr.testName.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [allRecords, search]);

  // Total unfiltered count
  const totalCount = allRecords.length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "REPORT_READY":
        return "text-status-completed bg-status-completed/10 border-status-completed/30";
      case "IN_PROGRESS":
        return "text-status-progress bg-status-progress/10 border-status-progress/30";
      case "PENDING":
      case "TEST_REQUESTED":
        return "text-status-pending bg-status-pending/10 border-status-pending/30";
      default:
        return "text-muted-foreground bg-muted border-border";
    }
  };

  const statusOptions = [
    { value: "ALL", label: "All", icon: ClipboardList },
    { value: "PENDING", label: "Pending", icon: Clock },
    { value: "COMPLETED", label: "Completed", icon: CheckCircle2 },
  ];

  return (
    <LabLayout>
      <div className="space-y-8">
        {/* ── Hero Header ──────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-lab/5 via-lab/[0.02] to-transparent border border-lab/10 p-6 sm:p-8">
          {/* Decorative background pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-lab" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-lab to-lab/80 items-center justify-center shadow-lg shadow-lab/20">
                <ClipboardList className="h-7 w-7 text-lab-foreground" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Test Queue
                </h1>
                <p className="text-sm text-muted-foreground/80 max-w-md">
                  {isLoading
                    ? "Loading your test queue…"
                    : `You have ${totalCount} case${totalCount !== 1 ? "s" : ""} in your queue. Process pending tests and submit results.`}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              className="border-lab/20 text-lab hover:bg-lab/5 hover:text-lab shrink-0"
              asChild
            >
              <Link href="/lab/dashboard">
                <Activity className="h-4 w-4 mr-2" />
                Dashboard
              </Link>
            </Button>
          </div>
        </div>

        {/* ── Search & Filter Card ─────────────────────────────── */}
        <Card className="border-2 border-dashed border-lab/15 bg-gradient-to-r from-lab/[0.02] to-transparent shadow-sm">
          <CardContent className="py-5 px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="h-9 w-9 rounded-xl bg-lab/10 flex items-center justify-center">
                  <Filter className="h-4 w-4 text-lab" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Search & Filter</p>
                  <p className="text-xs text-muted-foreground">
                    Find cases quickly
                  </p>
                </div>
              </div>

              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 pointer-events-none" />
                  <Input
                    placeholder="Search by patient, doctor, or test name…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 pr-9 h-10 bg-background/80 backdrop-blur-sm transition-shadow focus-visible:shadow-md focus-visible:border-lab/40"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-md hover:bg-muted/50"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {statusOptions.map((s) => (
                    <Button
                      key={s.value}
                      variant={statusFilter === s.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStatusFilter(s.value)}
                      className={`gap-1.5 transition-all ${
                        statusFilter === s.value
                          ? "bg-lab hover:bg-lab/90 shadow-sm shadow-lab/15"
                          : "border-border/60 hover:border-lab/30 hover:text-lab"
                      }`}
                    >
                      <s.icon className="h-3.5 w-3.5" />
                      {s.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Filter feedback */}
            {(search.trim() || statusFilter !== "ALL") && !isLoading && (
              <div className="mt-3 ml-0 sm:ml-[154px] flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 px-3 py-1.5 rounded-full border border-border/40">
                  <Search className="h-3 w-3" />
                  {filteredRecords.length} result
                  {filteredRecords.length !== 1 ? "s" : ""}
                  {search.trim() ? ` for "${search.trim()}"` : ""}
                </span>
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                  className="text-xs text-lab hover:text-lab/80 font-medium transition-colors"
                >
                  Clear filters
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Records List ────────────────────────────────────── */}
        <Card className="overflow-hidden border shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-lab/10 flex items-center justify-center">
                  <FlaskConical className="h-4 w-4 text-lab" />
                </div>
                <div>
                  <CardTitle className="text-base">
                    {statusFilter === "ALL"
                      ? "All Cases"
                      : statusFilter === "PENDING"
                        ? "Pending Cases"
                        : "Completed Cases"}
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    {filteredRecords.length} case
                    {filteredRecords.length !== 1 ? "s" : ""} found
                  </CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center space-y-3">
                  <Loader2 className="h-7 w-7 animate-spin text-lab mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Loading test queue…
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className="text-center py-20 px-4">
                <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <p className="font-semibold text-foreground/80 mb-1">
                  Failed to load test queue
                </p>
                <p className="text-sm text-muted-foreground">
                  Please check your connection and try again.
                </p>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <FlaskConical className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-foreground/80 mb-1">
                  {search || statusFilter !== "ALL"
                    ? "No matching cases"
                    : "No pending cases"}
                </p>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  {search || statusFilter !== "ALL"
                    ? "Try adjusting your search or filter."
                    : "New lab requests from doctors will appear here."}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredRecords.map((record, index) => {
                  const p = record.patient;
                  const initials = p.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();
                  const rowBg =
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/20";

                  return (
                    <Link
                      key={record._id}
                      href={`/lab/test-queue/${record._id}`}
                      className={`block px-5 py-4 ${rowBg} hover:bg-lab/[0.03] transition-all duration-200 group cursor-pointer`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        {/* Left: patient info */}
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-lab/25 to-lab/5 flex items-center justify-center border border-lab/10 shadow-sm transition-shadow group-hover:shadow-md group-hover:shadow-lab/10 mt-0.5">
                            <span className="text-sm font-bold text-lab">
                              {initials}
                            </span>
                          </div>
                          <div className="min-w-0 space-y-1.5">
                            <div>
                              <p className="font-semibold text-sm leading-none">
                                {p.name}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                                <span>
                                  {p.age} yrs •{" "}
                                  {p.gender === "M"
                                    ? "Male"
                                    : p.gender === "F"
                                      ? "Female"
                                      : "Other"}
                                </span>
                                {p.phone && (
                                  <>
                                    <span className="text-border">|</span>
                                    <span className="flex items-center gap-1">
                                      <Phone className="h-3 w-3" />
                                      {p.phone}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground/70 flex items-center gap-1.5">
                              <Stethoscope className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                Referred by {record.doctor.name}
                              </span>
                            </p>
                            {/* Lab request badges */}
                            <div className="flex flex-wrap gap-1.5">
                              {record.labRequests.map((lr) => (
                                <span
                                  key={lr._id}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${getStatusColor(lr.status)}`}
                                >
                                  {lr.status === "PENDING" && (
                                    <Clock className="h-2.5 w-2.5" />
                                  )}
                                  {lr.status === "IN_PROGRESS" && (
                                    <Activity className="h-2.5 w-2.5" />
                                  )}
                                  {(lr.status === "COMPLETED" ||
                                    lr.status === "REPORT_READY") && (
                                    <CheckCircle2 className="h-2.5 w-2.5" />
                                  )}
                                  {lr.testName}
                                  {lr.isRequired && " ★"}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Right: test count + arrow */}
                        <div className="flex items-center gap-3 shrink-0 mt-1">
                          <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-lab/5 border border-lab/10 px-2 py-0.5 text-[11px] font-medium text-lab">
                            <FlaskConical className="h-3 w-3" />
                            {record.labRequests.length}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-lab group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            {!isLoading && filteredRecords.length > 0 && (
              <div className="border-t bg-muted/10 px-5 py-3">
                <p className="text-center text-xs text-muted-foreground">
                  Showing {filteredRecords.length} of {totalCount} cases
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </LabLayout>
  );
}
