/**
 * calls.js — Call history and summaries
 */

import { Router } from 'express'
import { supabase } from '../server.js'

const router = Router()

// GET /api/calls?elder_id=xxx&limit=20
router.get('/', async (req, res) => {
  const { elder_id, limit = 20, offset = 0 } = req.query

  let query = supabase
    .from('call_summaries')
    .select('*')
    .order('call_date', { ascending: false })
    .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1)

  if (elder_id) query = query.eq('elder_id', elder_id)

  const { data, error, count } = await query
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data, total: count })
})

// GET /api/calls/:id — single call detail
router.get('/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('call_summaries')
    .select('*, call_transcripts(*)')
    .eq('id', req.params.id)
    .single()

  if (error) return res.status(404).json({ error: 'Call not found' })
  res.json(data)
})

export default router
