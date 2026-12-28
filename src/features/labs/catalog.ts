import data from './exercises.json'
import type { LocalizedText } from '../../app/types'
import type { LabCopy } from './copy'

export type Exercise = {
  id: string
  title: LocalizedText
  statement: LocalizedText
  input: LocalizedText
  constraints: string
  topic: keyof LabCopy['topics']
  difficulty: keyof LabCopy['levels']
  tests: string[][]
}

export const exercises = data as Exercise[]
export const levels = ['easy', 'medium', 'hard'] as const
export const topics = [...new Set(exercises.map(item => item.topic))]
export const starter = 'function solve(input) {\n  \n  return "";\n}'
export const matches = (output: string, expected: string) => output.trim() === expected.trim()
