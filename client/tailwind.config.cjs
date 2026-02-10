module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#2462FF',
        accent: '#46E07A',
        secondary: '#00C3D4',
        fondo: '#F1F2F4',
        texto: '#0E1A26',
        error: '#E24A4A',
        warning: '#F2B82E',
        grisMuyClaro: '#EDEFF2',
        grisClaro: '#D7DCE2',
        grisMedio: '#9EA5AE'
      },
      fontFamily: {
        inter: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        'sutil': '0 1px 6px rgba(16,24,40,0.04)',
        'interaccion': '0 6px 12px rgba(16,24,40,0.06)',
        'elevacion': '0 20px 40px rgba(16,24,40,0.12)'
      },
      borderRadius: {
        'sm': '8px',
        'md': '12px',
        'lg': '16px'
      },
      spacing: {
        'space-8': '8px',
        'space-16': '16px',
        'space-24': '24px',
        'space-32': '32px'
      }
    }
  },
  plugins: []
}


