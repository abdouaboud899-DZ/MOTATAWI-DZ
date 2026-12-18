import React, { useState } from 'react'
import ExternalImage from './ExternalImage'
import { DZ_CURATED_EXTERNAL_IMAGES, sanitizeExternalImageUrl } from './externalImageUtils'

export default function CommunityView({ onBack }) {
  const [posts, setPosts] = useState([
    {
      id: 'p1',
      author: '\u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ',
      text: '\u0645\u0639\u0627\u064b \u0646\u0635\u0646\u0639 \u0623\u062b\u0631\u0627\u064b \u0625\u064a\u062c\u0627\u0628\u064a\u0627\u064b \u0641\u064a \u0645\u062e\u062a\u0644\u0641 \u0648\u0644\u0627\u064a\u0627\u062a \u0627\u0644\u0648\u0637\u0646.',
      image: DZ_CURATED_EXTERNAL_IMAGES.algeriaNature[0],
      likes: 12
    }
  ])
  const [draftText, setDraftText] = useState('')
  const [draftImg, setDraftImg] = useState('')

  const handleAddPost = (e) => {
    e.preventDefault()
    if (!draftText.trim()) return
    const validUrl = sanitizeExternalImageUrl(draftImg) || DZ_CURATED_EXTERNAL_IMAGES.volunteerTree[0]
    setPosts((prev) => [
      { id: 'p-' + Date.now(), author: '\u0645\u062a\u0637\u0648\u0639 \u0645\u062a\u0641\u0627\u0639\u0644', text: draftText.trim(), image: validUrl, likes: 1 },
      ...prev
    ])
    setDraftText('')
    setDraftImg('')
  }

  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0627\u0644\u062a\u0637\u0648\u0639\u064a'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>

      <form onSubmit={handleAddPost} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, padding: 12, borderRadius: 12, background: '#f8fafc' }}>
        <input type="text" value={draftText} onChange={(e) => setDraftText(e.target.value)} placeholder={'\u0634\u0627\u0631\u0643 \u0645\u0628\u0627\u062f\u0631\u0629 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0645\u0639 \u0627\u0644\u0645\u062c\u062a\u0645\u0639...'} style={{ height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px' }} />
        <input type="url" value={draftImg} onChange={(e) => setDraftImg(e.target.value)} placeholder={'\u0631\u0627\u0628\u0637 \u0635\u0648\u0631\u0629 \u0645\u0628\u0627\u0634\u0631 https:// (\u0627\u062e\u062a\u064a\u0627\u0631\u064a)'} style={{ height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px' }} />
        <button type="submit" style={{ alignSelf: 'flex-start', padding: '8px 18px', borderRadius: 999, border: 'none', background: '#1b6b46', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{'\u0646\u0634\u0631'}</button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {posts.map((p) => (
          <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
            <strong style={{ color: '#0f2544' }}>{p.author}</strong>
            <p style={{ margin: '6px 0 10px', color: '#334155' }}>{p.text}</p>
            <ExternalImage src={p.image} fallbackUrls={DZ_CURATED_EXTERNAL_IMAGES.heroAlgiers} alt={p.author} style={{ width: '100%', height: 180, borderRadius: 10, marginBottom: 8 }} />
            <button type="button" onClick={() => setPosts((prev) => prev.map((item) => item.id === p.id ? { ...item, likes: item.likes + 1 } : item))} style={{ border: 'none', background: '#f1f5f9', padding: '5px 12px', borderRadius: 999, cursor: 'pointer', fontWeight: 700 }}>{'❤️ ' + p.likes}</button>
          </div>
        ))}
      </div>
    </div>
  )
}
