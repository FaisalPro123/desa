import { useState } from 'react';
import {
  MessageSquare,
  Send,
  Trash2,
  Pencil,
  X,
  Download,
} from 'lucide-react';

import { useApp } from '../../context/AppContext';
import { exportCsv } from '../../utils/exportCsv';

export default function AdminLaporan() {
  const {
    laporan,
    replyLaporan,
    deleteLaporan,
    updateLaporan,
    user,
  } = useApp();

  const isAdmin = user?.role === 'admin';

  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [confirm, setConfirm] = useState(null);

  // =========================
  // BUKA DETAIL LAPORAN
  // =========================
  const openDetail = (l) => {
    setSelected(l);
    setReply(l.balasan || '');
    setNewStatus(l.status || 'baru');
  };

  // =========================
  // TUTUP MODAL
  // =========================
  const close = () => {
    setSelected(null);
    setReply('');
    setNewStatus('');
  };

  // =========================
  // KIRIM BALASAN
  // =========================
  const handleReply = () => {
    if (!selected) return;

    if (!reply.trim()) {
      alert('Silakan tulis balasan terlebih dahulu.');
      return;
    }

    replyLaporan(
      selected.id,
      reply.trim(),
      newStatus
    );

    close();
  };

  // =========================
  // UBAH STATUS CEPAT
  // =========================
  const handleQuickEditStatus = (e, l) => {
    e.stopPropagation();

    let newSt;

    if (l.status === 'baru') {
      newSt = 'diproses';
    } else if (l.status === 'diproses') {
      newSt = 'selesai';
    } else {
      newSt = 'baru';
    }

    updateLaporan(l.id, {
      status: newSt,
    });
  };

  // =========================
  // STATUS
  // =========================
  const STATUS_COLOR = {
    baru: 'baru',
    diproses: 'diproses',
    selesai: 'selesai',
  };

  const STATUS_LABEL = {
    baru: 'Baru',
    diproses: 'Diproses',
    selesai: 'Selesai',
  };

  return (
    <div className="adm-page">

      {/* =========================
          HEADER
      ========================= */}
      <div className="adm-page-head">
        <div>
          <h1>Laporan Warga</h1>
          <p>
            Kelola pengaduan dan aspirasi warga desa
          </p>
        </div>

        <button
          className="btn-adm-outline"
          onClick={() =>
            exportCsv(laporan, 'data_laporan')
          }
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* =========================
          LIST LAPORAN
      ========================= */}
      <div className="laporan-list">

        {laporan.length === 0 ? (

          <div className="dash-empty">
            Belum ada laporan masuk
          </div>

        ) : (

          laporan.map((l) => (

            <div
              className="laporan-item"
              key={l.id}
              onClick={() => openDetail(l)}
            >

              {/* ICON LAPORAN */}
              <div className="lap-ico">
                <MessageSquare size={20} />
              </div>

              {/* ISI LAPORAN */}
              <div className="lap-body">

                <div className="lap-top">

                  <span className="lap-nama">
                    {l.nama}
                  </span>

                  <span
                    className={`status-badge ${
                      STATUS_COLOR[l.status] || 'baru'
                    }`}
                  >
                    {STATUS_LABEL[l.status] || 'Baru'}
                  </span>

                </div>

                <p className="lap-jenis">
                  {l.jenis}
                </p>

                <p className="lap-isi">
                  {l.isi?.slice(0, 100)}
                  {l.isi?.length > 100 ? '...' : ''}
                </p>

                <span className="lap-date">
                  {l.tanggal} · {l.telp}
                </span>

              </div>

              {/* =========================
                  TOMBOL EDIT & HAPUS
              ========================= */}
              {isAdmin && (

                <div
                  className="adm-actions"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    flexShrink: 0,
                    marginLeft: 'auto',
                  }}
                >

                  {/* TOMBOL EDIT */}
                  <button
                    type="button"
                    title="Ubah Status"
                    aria-label="Ubah Status"
                    onClick={(e) =>
                      handleQuickEditStatus(e, l)
                    }
                    style={{
                      width: '38px',
                      height: '38px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 'none',
                      borderRadius: '8px',
                      backgroundColor: '#3b82f6',
                      color: '#ffffff',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <Pencil
                      size={18}
                      strokeWidth={2.5}
                    />
                  </button>

                  {/* TOMBOL HAPUS */}
                  <button
                    type="button"
                    title="Hapus Laporan"
                    aria-label="Hapus Laporan"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirm(l.id);
                    }}
                    style={{
                      width: '38px',
                      height: '38px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 'none',
                      borderRadius: '8px',
                      backgroundColor: '#ef4444',
                      color: '#ffffff',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <Trash2
                      size={18}
                      strokeWidth={2.5}
                    />
                  </button>

                </div>

              )}

              {/* INDIKATOR SUDAH DIBALAS */}
              {l.balasan && (
                <div className="lap-replied-dot"></div>
              )}

            </div>

          ))

        )}

      </div>

      {/* =========================
          DETAIL MODAL
      ========================= */}
      {selected && (

        <div
          className="adm-modal-bg"
          onClick={close}
        >

          <div
            className="adm-modal wide"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="adm-modal-head">

              <h2>
                Detail Laporan
              </h2>

              <button
                type="button"
                onClick={close}
              >
                <X size={18} />
              </button>

            </div>

            {/* MODAL BODY */}
            <div className="adm-modal-body">

              <div className="lap-detail">

                <div className="lap-detail-row">
                  <span>Pelapor</span>
                  <b>{selected.nama}</b>
                </div>

                <div className="lap-detail-row">
                  <span>Telepon</span>
                  <b>{selected.telp}</b>
                </div>

                <div className="lap-detail-row">
                  <span>Jenis</span>
                  <b>{selected.jenis}</b>
                </div>

                <div className="lap-detail-row">
                  <span>Tanggal</span>
                  <b>{selected.tanggal}</b>
                </div>

                <div className="lap-detail-row col">
                  <span>Isi Laporan</span>
                  <p>{selected.isi}</p>
                </div>

                {selected.balasan && (

                  <div className="lap-detail-row col replied">

                    <span>
                      Balasan Sebelumnya
                    </span>

                    <p>
                      {selected.balasan}
                    </p>

                  </div>

                )}

              </div>

              {/* FORM BALASAN ADMIN */}
              {isAdmin && (

                <div className="lap-reply-form">

                  <div className="adm-form-group">

                    <label>
                      Update Status
                    </label>

                    <select
                      value={newStatus}
                      onChange={(e) =>
                        setNewStatus(e.target.value)
                      }
                    >

                      <option value="baru">
                        Baru
                      </option>

                      <option value="diproses">
                        Diproses
                      </option>

                      <option value="selesai">
                        Selesai
                      </option>

                    </select>

                  </div>

                  <div className="adm-form-group">

                    <label>
                      Balasan Admin
                    </label>

                    <textarea
                      rows={3}
                      value={reply}
                      onChange={(e) =>
                        setReply(e.target.value)
                      }
                      placeholder="Tulis balasan untuk pelapor..."
                    />

                  </div>

                </div>

              )}

            </div>

            {/* MODAL FOOTER */}
            <div className="adm-modal-foot">

              {isAdmin && (

                <button
                  type="button"
                  className="btn-adm-danger"
                  onClick={() => {
                    setConfirm(selected.id);
                    close();
                  }}
                >
                  <Trash2 size={14} />
                  Hapus
                </button>

              )}

              <button
                type="button"
                className="btn-adm-outline"
                onClick={close}
              >
                Tutup
              </button>

              {isAdmin && (

                <button
                  type="button"
                  className="btn-adm-primary"
                  onClick={handleReply}
                >
                  <Send size={15} />
                  Kirim Balasan
                </button>

              )}

            </div>

          </div>

        </div>

      )}

      {/* =========================
          MODAL KONFIRMASI HAPUS
      ========================= */}
      {confirm && (

        <div
          className="adm-modal-bg"
          onClick={() => setConfirm(null)}
        >

          <div
            className="adm-confirm"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <button
              type="button"
              className="adm-confirm-close"
              onClick={() =>
                setConfirm(null)
              }
            >
              <X size={16} />
            </button>

            <Trash2
              size={32}
              color="#ef4444"
            />

            <h3>
              Hapus laporan ini?
            </h3>

            <div className="adm-confirm-btns">

              <button
                type="button"
                className="btn-adm-outline"
                onClick={() =>
                  setConfirm(null)
                }
              >
                Batal
              </button>

              <button
                type="button"
                className="btn-adm-danger"
                onClick={() => {
                  deleteLaporan(confirm);
                  setConfirm(null);
                }}
              >
                <Trash2 size={14} />
                Hapus
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

