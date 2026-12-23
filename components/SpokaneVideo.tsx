const clips = {
  "provider": {
    "file": "spokane-provider-check",
    "name": "Aimee Heath",
    "theme": "Checking a doctor’s network",
    "cards": [
      [
        "Start with the card",
        "Which plan do you have?",
        "Write down the full plan name and the year of your visit. Two plans with the same insurer can have different networks."
      ],
      [
        "Call your health plan",
        "Check the exact office",
        "Ask, “Is my doctor in network at this street address on the day of my visit?” Write down the date and the call reference number."
      ],
      [
        "Check the rest of your care",
        "Who else will bill you?",
        "For imaging, ask about both the facility and the radiologist. Ask your plan whether the service needs approval."
      ],
      [
        "Call the office",
        "Confirm before you go",
        "Give the office your exact plan name. If answers differ, ask the plan to resolve the difference in writing before a scheduled visit."
      ]
    ]
  },
  "retirement": {
    "file": "spokane-retirement-dates",
    "name": "Devon West",
    "theme": "Medicare and retirement",
    "cards": [
      [
        "Before you retire",
        "Write down two dates",
        "Ask HR for your last day of work and the last day of active employee health coverage. They can be different."
      ],
      [
        "Talk with Social Security",
        "When should Part B start?",
        "Give Social Security both dates. Ask which enrollment period applies and what proof of employment you need."
      ],
      [
        "Ask about prescriptions",
        "Keep your drug notice",
        "Ask your employer for a written notice showing whether the prescription coverage is creditable. Keep it with your retirement papers."
      ],
      [
        "Before changing coverage",
        "Check the whole family",
        "Ask what happens to your spouse’s or dependents’ benefits. Confirm your new start date in writing before you drop coverage."
      ]
    ]
  }
} as const;

export default function SpokaneVideo({ topic }: { topic: keyof typeof clips }) {
  const { file, name, theme, cards } = clips[topic];
  return (
    <details className="my-4 rounded-xl border border-slate-300 bg-white px-4 text-slate-900">
      <summary className="cursor-pointer py-4 text-lg font-bold text-blue-900">{theme} · 40-second video</summary>
      <p className="mb-3 text-base">Silent video with on-screen instructions and a photo of {name}, licensed insurance agent.</p>
      <video controls playsInline preload="none" width="1080" height="960"
        className="mx-auto h-auto w-full max-w-md rounded-lg" aria-label={theme}
        poster={`/guides/${file}.jpg`} src={`/guides/${file}.mp4`}>
        Read the steps below.
      </video>
      <details className="my-3">
        <summary className="cursor-pointer py-3 font-semibold text-blue-800 underline">Read the video transcript</summary>
        <ol className="ml-6 list-decimal space-y-3 pb-3">
          {cards.map(([step, title, body]) => (
            <li key={step}><strong>{step} · {title}</strong><p>{body}</p></li>
          ))}
        </ol>
      </details>
    </details>
  );
}
