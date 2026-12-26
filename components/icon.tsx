/** A project's mark, sized to the capitals of the text it sits in. */
export function Icon({ file }: { file: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/icons/${file}`}
      alt=""
      className="mr-[0.35em] inline-block h-[0.95em] w-auto align-[-0.12em]"
    />
  )
}
