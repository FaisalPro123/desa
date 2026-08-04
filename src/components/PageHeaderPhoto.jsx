import heroBg from '../assets/hero-desa.png';

const PageHeaderPhoto = ({
  badge,
  badgeIcon,
  title,
  subtitle,
  onClose,
  showClose = false,
}) => {
  return (
    <div
      className="page-header-photo"
      style={{
        backgroundImage: `url(${heroBg})`,
        position: 'relative',
      }}
    >
      {/* ================================================= */}
      {/* TOMBOL SILANG / X */}
      {/* ================================================= */}

      {showClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',

            width: '44px',
            height: '44px',

            padding: '0',
            margin: '0',

            border: 'none',
            borderRadius: '50%',

            backgroundColor: 'rgba(75, 85, 99, 0.95)',

            color: '#ffffff', // Memastikan warna teks putih
            fontSize: '22px', // Ukuran simbol X
            fontWeight: 'bold',

            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

            cursor: 'pointer',

            zIndex: 9999,

            boxShadow:
              '0 4px 12px rgba(0, 0, 0, 0.3)',

            transition:
              'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              '#ef4444'; // Berubah merah saat disorot mouse

            e.currentTarget.style.transform =
              'scale(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor =
              'rgba(75, 85, 99, 0.95)';

            e.currentTarget.style.transform =
              'scale(1)';
          }}
        >
          {/* Menggunakan simbol silang murni HTML (anti-gagal) */}
          &#10005;
        </button>
      )}

      {/* ================================================= */}
      {/* OVERLAY */}
      {/* ================================================= */}

      <div className="page-header-overlay-new">

        <div className="page-header-inner">

          {/* BADGE */}

          {badge && (
            <div className="ph-badge">

              {badgeIcon}

              {badge}

            </div>
          )}

          {/* TITLE */}

          <h1 className="ph-title-gradient">
            {title}
          </h1>

          {/* SUBTITLE */}

          {subtitle && (
            <p>
              {subtitle}
            </p>
          )}

        </div>

      </div>

    </div>
  );
};

export default PageHeaderPhoto;