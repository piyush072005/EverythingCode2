import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { Shell } from '../components/Shell.jsx'

export function AboutPage() {
  return (
    <Shell>
      <div className="container-page py-12">
        <div className="card p-6">
          <h1 className="text-2xl font-bold">About Us</h1>
        </div>
      </div>
    </Shell>
  )
}
