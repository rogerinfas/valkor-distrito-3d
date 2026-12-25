import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PROJECT_META } from '../data/towers';

export default function InquiryModal({ isOpen, tower, floorData, unit, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    profile: 'Inversionista Patrimonial',
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={handleClose} aria-label="Cerrar">
          <X size={18} />
        </button>

        {submitted ? (
          <div className="modal-success">
            <div className="success-icon">
              <CheckCircle2 size={32} />
            </div>
            <div className="eyebrow">SOLICITUD REGISTRADA</div>
            <h3>Un Director de Patrimonio le contactará</h3>
            <p>
              Hemos enviado el dossier confidencial y planos de{' '}
              <strong>
                {unit
                  ? `${tower?.name} · ${floorData?.label} · Depto ${unit.code}`
                  : tower
                    ? tower.name
                    : `${PROJECT_META.brand} Distrito`}
              </strong>{' '}
              a <span className="mono">{form.email || 'su correo corporativo'}</span>.
            </p>
            <button className="btn-primary" onClick={handleClose}>
              Regresar al Visor 3D
            </button>
          </div>
        ) : (
          <>
            <div className="eyebrow">PRIVATE BROKERAGE DESK</div>
            <h3 className="modal-title">
              {unit
                ? `Cotizar Depto ${unit.code} · ${tower?.name}`
                : tower
                  ? `Dossier Comercial · ${tower.name}`
                  : 'Agendar Presentación Comercial'}
            </h3>
            <p className="modal-subtitle">
              Acceda a la lista confidencial de precios, proyección de rentabilidad y recorrido
              privado con el equipo comercial de {PROJECT_META.brand}.
            </p>

            <form className="modal-form" onSubmit={handleSubmit}>
              <label className="field">
                <span>Nombre completo</span>
                <input
                  required
                  type="text"
                  placeholder="Ej. Carlos Mendoza"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>

              <div className="field-row">
                <label className="field">
                  <span>Correo corporativo</span>
                  <input
                    required
                    type="email"
                    placeholder="nombre@empresa.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Teléfono / WhatsApp</span>
                  <input
                    required
                    type="tel"
                    placeholder="+51 999 000 000"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
              </div>

              <label className="field">
                <span>Perfil de inversión</span>
                <select
                  value={form.profile}
                  onChange={(e) => setForm({ ...form, profile: e.target.value })}
                >
                  <option>Inversionista Patrimonial</option>
                  <option>Uso Residencial Propio</option>
                  <option>Family Office / Fondo Inmobiliario</option>
                  <option>Brokerage Corporativo</option>
                </select>
              </label>

              <div className="modal-trust">
                <ShieldCheck size={15} />
                <span>Atención confidencial directa sin intermediarios.</span>
              </div>

              <button type="submit" className="btn-primary">
                Confirmar Solicitud Ejecutiva
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
