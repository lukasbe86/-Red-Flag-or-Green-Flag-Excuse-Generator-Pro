export const TARGETS = [
  { value: 'partner', label: 'Partner/in' },
  { value: 'chef',    label: 'Chef/in' },
  { value: 'freunde', label: 'Freunde' },
  { value: 'eltern',  label: 'Eltern' },
]

export const chipStyle = (active) => ({
  padding: '5px 14px', borderRadius: '999px', fontSize: '0.8rem',
  fontFamily: 'inherit', fontWeight: active ? 700 : 400,
  border: '1.5px solid', cursor: 'pointer',
  background: active ? '#00E676' : 'transparent',
  borderColor: active ? '#00E676' : '#222',
  color: active ? '#000' : '#444',
  transition: 'transform 0.15s',
})
