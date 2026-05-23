/**
 * elders.js — CRUD routes for elder profiles
 */

import { Router } from 'express'
import { supabase } from '../server.js'

const router = Router()

// GET /api/elders — list all elders for authenticated family
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('elders')
    .select('*, medications(*), family_members(*)')

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET /api/elders/:id
router.get('/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('elders')
    .select('*, medications(*), family_members(*)')
    .eq('id', req.params.id)
    .single()

  if (error) return res.status(404).json({ error: 'Elder not found' })
  res.json(data)
})

// POST /api/elders — create new elder profile
router.post('/', async (req, res) => {
  const { name, phone, language, age, address, call_time } = req.body

  // Validate required fields
  if (!name || !phone) {
    return res.status(400).json({ error: 'name and phone are required' })
  }

  const { data, error } = await supabase
    .from('elders')
    .insert({
      name, phone, language: language || 'Hindi',
      age, address, call_time: call_time || '09:30',
      status: 'active', streak: 0,
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

// PATCH /api/elders/:id
router.patch('/:id', async (req, res) => {
  const allowed = ['name', 'phone', 'language', 'age', 'address', 'call_time', 'status']
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => allowed.includes(k))
  )

  const { data, error } = await supabase
    .from('elders')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// DELETE /api/elders/:id (soft delete)
router.delete('/:id', async (req, res) => {
  const { error } = await supabase
    .from('elders')
    .update({ status: 'inactive' })
    .eq('id', req.params.id)

  if (error) return res.status(500).json({ error: error.message })
  res.json({ success: true })
})

// POST /api/elders/:id/test-call — trigger a manual test call
router.post('/:id/test-call', async (req, res) => {
  const { data: elder } = await supabase
    .from('elders')
    .select('*, medications(*)')
    .eq('id', req.params.id)
    .single()

  if (!elder) return res.status(404).json({ error: 'Elder not found' })

  const { initiateCall } = await import('../services/callScheduler.js')

  try {
    await initiateCall(elder)
    res.json({ success: true, message: `Test call initiated to ${elder.phone}` })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
