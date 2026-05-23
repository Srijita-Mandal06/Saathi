/**
 * alerts.js — Alert management routes
 */

import { Router } from 'express'
import { supabase } from '../server.js'

const router = Router()

// GET /api/alerts?elder_id=xxx
router.get('/', async (req, res) => {
  const { elder_id } = req.query

  let query = supabase
    .from('alerts')
    .select('*')
    .order('created_at', { ascending: false })

  if (elder_id) query = query.eq('elder_id', elder_id)

  const { data, error } = await query
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// PATCH /api/alerts/:id/resolve
router.patch('/:id/resolve', async (req, res) => {
  const { data, error } = await supabase
    .from('alerts')
    .update({ resolved: true, resolved_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

export default router
