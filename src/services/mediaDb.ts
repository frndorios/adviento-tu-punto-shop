import { useEffect, useState } from 'react'

const DB_NAME = 'adviento-libre-media'
const STORE_NAME = 'blobs'
const DB_VERSION = 1

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function saveLocalBlob(key: string, blob: Blob): Promise<string> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(blob, key)
    tx.oncomplete = () => resolve(`idb:${key}`)
    tx.onerror = () => reject(tx.error)
  })
}

export async function getLocalBlob(key: string): Promise<Blob | null> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(key)
    req.onsuccess = () => resolve((req.result as Blob) ?? null)
    req.onerror = () => reject(req.error)
  })
}

export async function deleteLocalBlob(url: string): Promise<void> {
  if (!url.startsWith('idb:')) return
  const key = url.slice(4)
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * Resolves either a remote HTTPS URL or a local `idb:<key>` blob URL into a renderable src string.
 */
export function useResolvedMediaUrl(rawUrl?: string | null): string | null {
  const [resolved, setResolved] = useState<string | null>(() => {
    if (!rawUrl) return null
    return rawUrl.startsWith('idb:') ? null : rawUrl
  })

  useEffect(() => {
    if (!rawUrl) {
      setResolved(null)
      return
    }
    if (!rawUrl.startsWith('idb:')) {
      setResolved(rawUrl)
      return
    }

    let revoked = false
    let objectUrl: string | null = null
    const key = rawUrl.slice(4)

    getLocalBlob(key)
      .then((blob) => {
        if (revoked || !blob) return
        objectUrl = URL.createObjectURL(blob)
        setResolved(objectUrl)
      })
      .catch(() => {
        if (!revoked) setResolved(null)
      })

    return () => {
      revoked = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [rawUrl])

  return resolved
}
