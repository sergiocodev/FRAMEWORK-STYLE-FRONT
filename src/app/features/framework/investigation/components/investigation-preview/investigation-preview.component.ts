import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-investigation-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './investigation-preview.component.html',
  styleUrls: ['./investigation-preview.component.scss']
})
export class InvestigationPreviewComponent implements OnChanges {
  @Input() project: any;

  // Phase 1 Data
  @Input() problema: string = '';
  @Input() objetivo: string = '';
  @Input() producto: string = '';

  @Input() expectativas: string = '';
  @Input() referencias: { url: string, notas: string }[] = [];
  @Input() analisisActual: string = '';

  @Input() usuarios: any[] = [];

  @Input() recursos: any[] = [];
  @Input() restricciones: string = '';
  @Input() identidadMarca: {
    tieneManual: boolean;
    nombre?: string;
    colores: string;
    notas: string;
    tipografia?: { principal?: string; secundaria?: string };
  } = { tieneManual: false, nombre: '', colores: '', notas: '' };

  safeMarkdown: SafeHtml = '';
  copySuccess: boolean = false;
  private sanitizer = inject(DomSanitizer);

  getImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) {
      return url;
    }
    return `${environment.apiUrl}${url}`;
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.updatePreview();
  }

  private updatePreview() {
    const htmlString = this.generateMarkdown();
    this.safeMarkdown = this.sanitizer.bypassSecurityTrustHtml(htmlString);
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private formatReportText(value?: string, fallback: string = 'No especificado'): string {
    const cleaned = (value || '').replace(/\r\n/g, '\n').trim();
    if (!cleaned) {
      return `<em>${this.escapeHtml(fallback)}</em>`;
    }
    return this.escapeHtml(cleaned)
      .split('\n')
      .map(line => line.trimEnd())
      .join('<br>');
  }

  copyMarkdown() {
    const raw = this.generateMarkdown();
    navigator.clipboard.writeText(raw).then(() => {
      this.copySuccess = true;
      setTimeout(() => this.copySuccess = false, 2500);
    });
  }

  printDocument() {
    window.print();
  }

  private generateMarkdown(): string {
    const date = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

    let usersHtml = '';
    if (this.usuarios && this.usuarios.length > 0) {
      usersHtml = this.usuarios.map(u => {
        const cleanRole = (u.role || '').trim();
        const cleanName = (u.name || '').trim();
        const validNeeds = (u.needs || []).map((n: string) => (n || '').trim()).filter((n: string) => n.length > 0);
        const needsListHtml = validNeeds.length > 0
          ? `<ul class="report-list small text-secondary">${validNeeds.map((n: string) => `<li>${this.formatReportText(n, '')}</li>`).join('')}</ul>`
          : `<p class="text-muted small fst-italic report-text">Sin necesidades registradas.</p>`;
        return `
<div class="user-preview-card p-3 rounded-3 border bg-light mb-2">
  <div class="d-flex align-items-center justify-content-between mb-2">
    <div class="d-flex align-items-center gap-2">
      <div class="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0" style="width: 30px; height: 30px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      </div>
      <strong class="text-dark">${this.escapeHtml(cleanRole || 'Rol sin definir')} — ${this.escapeHtml(cleanName || 'Usuario sin nombre')}</strong>
    </div>
    <span class="badge bg-secondary-subtle text-secondary">${this.escapeHtml(u.tag || 'General')}</span>
  </div>
  ${needsListHtml}
</div>
      `;
      }).join('');
    } else {
      usersHtml = '<p class="text-muted small fst-italic report-text">No se han registrado arquetipos de usuario.</p>';
    }

    const isVisibleImage = (name: string = '', mime: string = '', url: string = ''): boolean => {
      if (!url) return false;
      const lowerName = name.toLowerCase();
      const lowerUrl = url.toLowerCase().split('?')[0];
      return mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(lowerName) || /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(lowerUrl) || lowerUrl.startsWith('data:image/');
    };

    let filesHtml = '';
    if (this.recursos && this.recursos.length > 0) {
      const docFiles = this.recursos.filter(r => !isVisibleImage(r.name || '', r.mimeType || '', r.url || ''));
      const imgFiles = this.recursos.filter(r => isVisibleImage(r.name || '', r.mimeType || '', r.url || ''));

      const docListHtml = docFiles.length > 0
        ? `<ul class="report-list small text-secondary ${imgFiles.length > 0 ? 'mb-3' : ''}">` +
          docFiles.map(r => `<li><strong>${this.escapeHtml(r.name || '')}</strong>${r.size ? ` (${this.escapeHtml(r.size)})` : ''}</li>`).join('') +
          `</ul>`
        : '';

      const imgGridHtml = imgFiles.length > 0
        ? `<div class="d-flex flex-column gap-3">` +
          imgFiles.map(r => {
            const fullUrl = this.escapeHtml(this.getImageUrl(r.url));
            const fileName = this.escapeHtml(r.name || 'Imagen adjunta');
            const fileSize = r.size ? ` (${this.escapeHtml(r.size)})` : '';
            return `<div class="p-2 bg-white rounded-3 border">
              <div class="small text-dark fw-semibold mb-2">${fileName}<span class="text-muted fw-normal">${fileSize}</span></div>
              <img src="${fullUrl}" alt="${fileName}" style="max-width: 100%; max-height: 260px; width: auto; height: auto; object-fit: contain; border-radius: 6px; display: block;">
            </div>`;
          }).join('') +
          `</div>`
        : '';

      filesHtml = docListHtml + imgGridHtml;
    } else {
      filesHtml = '<p class="text-muted small fst-italic report-text">No se adjuntaron archivos adicionales.</p>';
    }

    let refsHtml = '';
    if (this.referencias && this.referencias.length > 0) {
      refsHtml = `<ul class="report-list small text-secondary">` +
        this.referencias.map(r => {
          const fullUrl = this.getImageUrl(r.url);
          const showThumb = isVisibleImage(r.url || '', '', fullUrl);
          const imgHtml = showThumb
            ? `<div class="mt-1 mb-2"><img src="${this.escapeHtml(fullUrl)}" alt="Referencia visual" style="max-width: 100%; max-height: 220px; width: auto; height: auto; object-fit: contain; border-radius: 6px; border: 1px solid #e2e8f0; display: block;"></div>`
            : '';
          return `<li><a href="${this.escapeHtml(fullUrl)}" target="_blank">${this.escapeHtml(r.url || 'Imagen adjunta')}</a>${r.notas ? ` — <em>${this.formatReportText(r.notas, '')}</em>` : ''}${imgHtml}</li>`;
        }).join('') +
        `</ul>`;
    } else {
      refsHtml = '<p class="text-muted small fst-italic report-text">Sin referencias visuales registradas.</p>';
    }

    const brandLines: string[] = [];
    if (this.identidadMarca?.tieneManual) {
      if ((this.identidadMarca?.nombre || '').trim()) {
        brandLines.push(`<strong>Empresa / Producto:</strong> ${this.formatReportText(this.identidadMarca.nombre, '')}`);
      }
      if ((this.identidadMarca?.colores || '').trim()) {
        brandLines.push(`<strong>Colores:</strong> ${this.formatReportText(this.identidadMarca.colores, '')}`);
      }
      const typoPrincipal = (this.identidadMarca?.tipografia?.principal || '').trim();
      const typoSecundaria = (this.identidadMarca?.tipografia?.secundaria || '').trim();
      if (typoPrincipal || typoSecundaria) {
        const typoParts = [
          typoPrincipal ? `Principal: ${this.formatReportText(typoPrincipal, '')}` : '',
          typoSecundaria ? `Secundaria: ${this.formatReportText(typoSecundaria, '')}` : ''
        ].filter(Boolean);
        brandLines.push(`<strong>Tipografía corporativa:</strong> ${typoParts.join(' · ')}`);
      }
      if ((this.identidadMarca?.notas || '').trim()) {
        brandLines.push(`<strong>Notas visuales:</strong> ${this.formatReportText(this.identidadMarca.notas, '')}`);
      }
    }
    const brandHtml = brandLines.length > 0
      ? brandLines.join('<br>')
      : `<em>Sin lineamientos definidos</em>`;

    return `
<div class="doc-header d-flex justify-content-between align-items-start mb-4 pb-3 border-bottom">
  <div class="d-flex align-items-center gap-3">
    <div class="brand-badge bg-primary text-white d-flex align-items-center justify-content-center rounded-3 fs-4 fw-bold shadow-sm" style="width: 44px; height: 44px;">
      S
    </div>
    <div>
      <h4 class="fw-bold text-dark mb-0 fs-5" style="letter-spacing: 0.5px;">STYLE Framework</h4>
      <p class="text-secondary mb-0 small">Informe de Investigación de Interfaz · Fase 1</p>
    </div>
  </div>
  <div class="text-end">
    <span class="badge bg-success-subtle text-success border-0 px-2 py-1 mb-1">Informe Oficial</span>
    <p class="text-secondary mb-0 small"><strong>Proyecto:</strong> ${this.escapeHtml(this.project?.title || 'Sin nombre')}</p>
    <p class="text-secondary mb-0 small"><strong>Cliente:</strong> ${this.escapeHtml(this.project?.client || 'General')}</p>
    <p class="text-muted mb-0 small" style="font-size: 0.75rem;">${date}</p>
  </div>
</div>

<div class="doc-body text-dark">

  <div class="section-block mb-4">
    <h6 class="fw-bold text-primary text-uppercase mb-2" style="font-size: 0.8rem; letter-spacing: 0.5px;">1. Comprensión del Proyecto</h6>
    <div class="p-3 rounded-3 border bg-light-subtle">
      <div class="mb-2">
        <strong class="small d-block text-dark">Problema o Necesidad:</strong>
        <p class="text-secondary small report-text">${this.formatReportText(this.problema, 'No especificado')}</p>
      </div>
      <div class="mb-2">
        <strong class="small d-block text-dark">Objetivo del Proyecto:</strong>
        <p class="text-secondary small report-text">${this.formatReportText(this.objetivo, 'No especificado')}</p>
      </div>
      <div>
        <strong class="small d-block text-dark">Tipo de Plataforma o Producto:</strong>
        <p class="text-secondary small report-text">${this.formatReportText(this.producto, 'No especificado')}</p>
      </div>
    </div>
  </div>

  <div class="section-block mb-4">
    <h6 class="fw-bold text-primary text-uppercase mb-2" style="font-size: 0.8rem; letter-spacing: 0.5px;">2. Expectativas y Referencias</h6>
    <div class="p-3 rounded-3 border bg-light-subtle">
      <div class="mb-2">
        <strong class="small d-block text-dark">Expectativas Estéticas:</strong>
        <p class="text-secondary small report-text">${this.formatReportText(this.expectativas, 'No especificado')}</p>
      </div>
      <div class="mb-2">
        <strong class="small d-block text-dark">Referencias Visuales:</strong>
        ${refsHtml}
      </div>
      <div>
        <strong class="small d-block text-dark">Análisis de Situación Actual:</strong>
        <p class="text-secondary small report-text">${this.formatReportText(this.analisisActual, 'No aplica o sin registrar')}</p>
      </div>
    </div>
  </div>

  <div class="section-block mb-4">
    <h6 class="fw-bold text-primary text-uppercase mb-2" style="font-size: 0.8rem; letter-spacing: 0.5px;">3. Arquetipos de Usuario</h6>
    ${usersHtml}
  </div>

  <div class="section-block mb-3">
    <h6 class="fw-bold text-primary text-uppercase mb-2" style="font-size: 0.8rem; letter-spacing: 0.5px;">4. Recursos, Restricciones y Marca</h6>
    <div class="p-3 rounded-3 border bg-light-subtle">
      <div class="mb-2">
        <strong class="small d-block text-dark">Restricciones Técnicas:</strong>
        <p class="text-secondary small report-text">${this.formatReportText(this.restricciones, 'No especificadas')}</p>
      </div>
      <div class="mb-2">
        <strong class="small d-block text-dark">Identidad de Marca:</strong>
        <div class="text-secondary small report-text">${brandHtml}</div>
      </div>
      <div>
        <strong class="small d-block text-dark">Archivos Adjuntos:</strong>
        ${filesHtml}
      </div>
    </div>
  </div>

</div>
    `;
  }
}
