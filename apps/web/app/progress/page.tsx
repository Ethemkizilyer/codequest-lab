"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../features/auth/auth-context";
import { fetchProgress } from "../../features/progress/progress.api";
export default function ProgressPage() {
 const router=useRouter(); const {accessToken,isLoading}=useAuth(); const [items,setItems]=useState<Awaited<ReturnType<typeof fetchProgress>>["data"]>([]); const [error,setError]=useState<string|null>(null);
 useEffect(()=>{if(isLoading)return;if(!accessToken){router.replace("/login");return;} void fetchProgress(accessToken).then(r=>setItems(r.data)).catch(()=>setError("Progress could not be loaded."));},[accessToken,isLoading,router]);
 if(isLoading||!accessToken)return <main className="dashboard-shell"><p className="loading-state">Loading progress...</p></main>;
 return <main className="dashboard-shell"><Link className="back-link" href="/dashboard">← Dashboard</Link><p className="eyebrow">CODEQUEST LAB / PROGRESS</p><h1>Everything you have built.</h1>{error?<p className="form-error">{error}</p>:items.length===0?<p className="empty-state">No completed quests yet.</p>:<div className="recent-list">{items.map(item=><article className="recent-item" key={item.id}><div><span className="level">{item.status}</span><h3>{item.quest.title}</h3><p>{item.quest.learningPath.title}</p></div><strong>+{item.earnedXp} XP</strong></article>)}</div>}</main>;
}
