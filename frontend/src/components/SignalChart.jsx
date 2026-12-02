
import { useState } from 'react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Brush
} from 'recharts'

function getInitialChannels(preview) {
  return Array.from(
    { length: Math.min(8, preview?.length || 0) },
    (_, index) => index
  )
}

function SignalChart({ preview }) {
  const [chartState, setChartState] = useState(() => ({
    preview,
    selectedChannels: getInitialChannels(preview),
    channelToAdd: '8'
  }))

  // Reset selections when a new preview arrives.
  if (chartState.preview !== preview) {
    setChartState({
      preview,
      selectedChannels: getInitialChannels(preview),
      channelToAdd: '8'
    })
  }

  const { selectedChannels, channelToAdd } = chartState

  function addChannel() {
    const channelIndex = Number(channelToAdd)

    if (channelIndex < 0 || channelIndex >= preview.length) return

    setChartState(current => ({
      ...current,
      selectedChannels: current.selectedChannels.includes(channelIndex)
        ? current.selectedChannels
        : [...current.selectedChannels, channelIndex]
    }))
  }

  function removeChannel(channelIndex) {
    setChartState(current => ({
      ...current,
      selectedChannels: current.selectedChannels.filter(
        index => index !== channelIndex
      )
    }))
  }

  if (!preview || preview.length === 0) {
    return <p>No signal data available.</p>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          EEG Signal Visualization
        </h2>
        <p className="text-sm text-[#657A68]">
          Select the EEG channels you want to inspect.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={channelToAdd}
          onChange={e =>
            setChartState(current => ({
              ...current,
              channelToAdd: e.target.value
            }))
          }
          className="rounded-xl border border-[#D9C6D5] bg-white px-4 py-3"
        >
          {preview.map((_, index) => (
            <option key={index} value={index}>
              Channel {index + 1}
            </option>
          ))}
        </select>

        <button
          onClick={addChannel}
          disabled={selectedChannels.includes(Number(channelToAdd))}
          className="rounded-full bg-[#657A68] px-6 py-3 text-white disabled:opacity-40"
        >
          Add channel
        </button>
      </div>

      <p className="text-sm text-[#657A68]">
        Showing {selectedChannels.length} of {preview.length} channels
      </p>

      {selectedChannels.map(channelIndex => (
        <div
          key={channelIndex}
          className="rounded-2xl border border-[#D9C6D5] bg-white p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-medium">
              Channel {channelIndex + 1}
            </h3>

            <button
              onClick={() => removeChannel(channelIndex)}
              className="text-sm text-[#9B5148] hover:underline"
            >
              Remove
            </button>
          </div>

          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={preview[channelIndex]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="sample" />
              <YAxis />
              <Tooltip />

              <Line
                type="monotone"
                dataKey="value"
                stroke="#657A68"
                dot={false}
                strokeWidth={1.5}
                isAnimationActive={false}
              />

              <Brush
                dataKey="sample"
                height={25}
                stroke="#657A68"
                fill="#F5F1E8"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ))}
    </div>
  )
}

export default SignalChart
