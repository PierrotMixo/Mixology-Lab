
import { useState } from 'react'
import {
  BookOpen,
  Clock3,
  Coffee,
  FileText,
  HeartHandshake,
  Search,
  ShieldCheck,
} from 'lucide-react'

const topics = [
  {
    icon: Clock3,
    title: 'Temps de travail',
    description: 'Heures supplémentaires, pauses, repos et durée maximale.',
  },
  {
    icon: Coffee,
    title: 'Rémunération',
    description: 'Minima conventionnels, heures majorées et avantages en nature.',
  },
  {
    icon: FileText,
    title: 'Contrat & période d’essai',
    description: 'Classification, renouvellement, rupture et préavis.',
  },
  {
    icon: HeartHandshake,
    title: 'Congés & absences',
    description: 'Congés payés, maladie, événements familiaux et jours fériés.',
  },
]

const examples = [
  'Mon patron peut-il me faire travailler 10 heures sans pause ?',
  'Comment sont payées mes heures supplémentaires en HCR ?',
  'Quel est mon préavis si je romps ma période d’essai ?',
  'Quels jours puis-je prendre pour un décès dans ma famille ?',
]

export default function RightsHome() {
  const [question, setQuestion] = useState('')
  const [notice, setNotice] = useState('')

  const prepareQuestion = (value: string) => {
    setQuestion(value)
    setNotice(
      'La recherche juridique sera activée dès que la base officielle sera intégrée.'
    )
  }

  return (
    <section className="view rights-view">
      <div className="eyebrow">EMPLOYEE RIGHTS · FRANCE</div>

      <h1>Mes droits <em>en CHR.</em></h1>

      <p className="lead">
        Des réponses claires sur tes droits au travail, avec les textes
        officiels pour vérifier chaque information.
      </p>

      <div className="rights-intro">
        <div className="rights-intro-icon">
          <ShieldCheck size={22} />
        </div>
        <div>
          <strong>Comprendre ses droits, sans jargon.</strong>
          <p>
            Le module commencera par la convention collective HCR (IDCC 1979)
            et le Code du travail. Le champ d’application sera vérifié avant
            toute réponse.
          </p>
        </div>
      </div>

      <div className="rights-section-heading">
        <div className="eyebrow">EXPLORER PAR THÈME</div>
        <h2>Les sujets essentiels</h2>
      </div>

      <div className="rights-topic-grid">
        {topics.map(({ icon: Icon, title, description }) => (
          <article className="rights-topic" key={title}>
            <Icon size={19} />
            <strong>{title}</strong>
            <p>{description}</p>
          </article>
        ))}
      </div>

      <div className="rights-section-heading">
        <div className="eyebrow">ASSISTANT JURIDIQUE</div>
        <h2>Quelle est ta question ?</h2>
      </div>

      <div className="panel rights-question-panel">
        <label className="field-label" htmlFor="rights-question">
          DÉCRIS TA SITUATION
        </label>

        <textarea
          id="rights-question"
          value={question}
          onChange={event => {
            setQuestion(event.target.value)
            setNotice('')
          }}
          placeholder="Ex. : Je travaille dans un bar et mon planning prévoit..."
          rows={4}
        />

        <button
          className="primary-btn"
          type="button"
          disabled={!question.trim()}
          onClick={() => prepareQuestion(question.trim())}
        >
          <Search size={17} /> Préparer ma question
        </button>

        {notice && (
          <p className="rights-notice" role="status">
            {notice}
          </p>
        )}

        <p className="microcopy">
          Cette première version prépare l’interface. Elle ne délivre pas
          encore de conseil juridique automatisé.
        </p>
      </div>

      <div className="rights-examples">
        <strong>Quelques exemples de questions</strong>

        {examples.map(example => (
          <button
            key={example}
            type="button"
            onClick={() => prepareQuestion(example)}
          >
            <BookOpen size={15} />
            <span>{example}</span>
          </button>
        ))}
      </div>

      <div className="safety-note">
        <strong>Une réponse doit pouvoir être vérifiée.</strong>
        <p>
          L’assistant citera les articles et leur version applicable. Il
          distinguera le Code du travail, la convention collective, les accords
          d’entreprise et les dispositions du contrat. En cas d’incertitude,
          il devra le dire clairement.
        </p>
      </div>
    </section>
  )
}
