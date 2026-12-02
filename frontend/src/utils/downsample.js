
export function downsample(signal, targetPoints = 800) {
  return signal.map((channel) => {
    if (channel.length <= targetPoints) {
      return channel.map((value, index) => ({
        sample: index,
        value,
      }))
    }

    const bucketSize = channel.length / targetPoints
    const result = []

    for (let i = 0; i < targetPoints; i++) {
      const start = Math.floor(i * bucketSize)
      const end = Math.min(
        Math.floor((i + 1) * bucketSize),
        channel.length
      )

      let minIndex = start
      let maxIndex = start

      for (let j = start + 1; j < end; j++) {
        if (channel[j] < channel[minIndex]) minIndex = j
        if (channel[j] > channel[maxIndex]) maxIndex = j
      }

      const indexes = [minIndex, maxIndex].sort((a, b) => a - b)

      for (const index of indexes) {
        result.push({
          sample: index,
          value: channel[index],
        })
      }
    }

    return result
  })
}
