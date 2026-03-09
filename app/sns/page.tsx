"use client";

import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";

interface SnsItem {
  id: number;
  title: string;
  url: string;
  thumbnail_url: string;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
}

export default function SnsPage() {
  const [items, setItems] = useState<SnsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ title: "", url: "" });
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const selectedFile = useRef<File | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("sns_items")
      .select("*")
      .order("sort_order", { ascending: true });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    selectedFile.current = file;
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!selectedFile.current || !form.url) return;
    setUploading(true);

    const file = selectedFile.current;
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("sns-thumbnails")
      .upload(fileName, file);

    if (uploadError) {
      alert("업로드 실패: " + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("sns-thumbnails")
      .getPublicUrl(fileName);

    const maxOrder = items.length > 0 ? Math.max(...items.map(i => i.sort_order)) + 1 : 0;

    await supabase.from("sns_items").insert([{
      title: form.title,
      url: form.url,
      thumbnail_url: urlData.publicUrl,
      sort_order: maxOrder,
    }]);

    setForm({ title: "", url: "" });
    setPreview(null);
    selectedFile.current = null;
    if (fileRef.current) fileRef.current.value = "";
    setShowForm(false);
    setUploading(false);
    fetchItems();
  };

  const toggleVisible = async (item: SnsItem) => {
    await supabase.from("sns_items").update({ is_visible: !item.is_visible }).eq("id", item.id);
    fetchItems();
  };

  const deleteItem = async (item: SnsItem) => {
    if (!confirm("삭제하시겠습니까?")) return;
    // 스토리지에서 파일 삭제
    const path = item.thumbnail_url.split("/sns-thumbnails/")[1];
    if (path) await supabase.storage.from("sns-thumbnails").remove([path]);
    await supabase.from("sns_items").delete().eq("id", item.id);
    fetchItems();
  };

  const moveOrder = async (index: number, direction: "up" | "down") => {
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= items.length) return;

    const a = items[index];
    const b = items[swapIndex];

    await Promise.all([
      supabase.from("sns_items").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("sns_items").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    fetchItems();
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-base font-bold">SNS 관리</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
        >
          {showForm ? "취소" : "+ 새 항목"}
        </button>
      </div>

      {/* 등록 폼 */}
      {showForm && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="max-w-xl space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">썸네일 이미지</label>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange}
                className="text-sm" />
              {preview && (
                <img src={preview} alt="미리보기" className="mt-2 w-32 h-32 object-cover rounded border" />
              )}
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">제목 (선택)</label>
              <input type="text" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                placeholder="SNS 게시물 제목" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">링크 URL</label>
              <input type="url" value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                placeholder="https://" />
            </div>
            <button
              onClick={handleSubmit}
              disabled={uploading || !selectedFile.current || !form.url}
              className="px-6 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 transition disabled:opacity-40"
            >
              {uploading ? "업로드 중..." : "등록"}
            </button>
          </div>
        </div>
      )}

      {/* 목록 */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <p className="text-gray-400">로딩 중...</p>
        ) : items.length === 0 ? (
          <p className="text-gray-400">등록된 SNS 항목이 없습니다.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 w-12">순서</th>
                <th className="py-2 w-20">썸네일</th>
                <th className="py-2">제목</th>
                <th className="py-2">URL</th>
                <th className="py-2 w-16 text-center">노출</th>
                <th className="py-2 w-24 text-center">관리</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-2">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveOrder(index, "up")}
                        disabled={index === 0}
                        className="text-gray-400 hover:text-black disabled:opacity-20 text-xs leading-none">▲</button>
                      <button onClick={() => moveOrder(index, "down")}
                        disabled={index === items.length - 1}
                        className="text-gray-400 hover:text-black disabled:opacity-20 text-xs leading-none">▼</button>
                    </div>
                  </td>
                  <td className="py-2">
                    <img src={item.thumbnail_url} alt="" className="w-14 h-14 object-cover rounded border" />
                  </td>
                  <td className="py-2 text-gray-700">{item.title || "-"}</td>
                  <td className="py-2">
                    <a href={item.url} target="_blank" rel="noopener noreferrer"
                      className="text-blue-600 hover:underline truncate block max-w-xs">{item.url}</a>
                  </td>
                  <td className="py-2 text-center">
                    <input type="checkbox" checked={item.is_visible}
                      onChange={() => toggleVisible(item)}
                      className="w-4 h-4 accent-blue-600 cursor-pointer" />
                  </td>
                  <td className="py-2 text-center">
                    <button onClick={() => deleteItem(item)}
                      className="text-red-500 hover:underline text-xs">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
