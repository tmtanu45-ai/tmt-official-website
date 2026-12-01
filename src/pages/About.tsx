import { Link } from 'react-router-dom';
import { Target, Eye, Users, Zap, Code2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const VALUES = [
  { icon: Target, title: 'Quality First', description: 'We publish useful, carefully prepared technology content.' },
  { icon: Eye, title: 'Transparency', description: 'We value honest reviews, clear information and responsible publishing.' },
  { icon: Users, title: 'Community Driven', description: 'Our audience helps shape what we build and publish.' },
  { icon: Zap, title: 'Innovation Focus', description: 'We explore emerging technology and practical applications.' },
  { icon: Code2, title: 'Open Knowledge', description: 'We share knowledge to help people learn and build.' },
];

export function About() {
  return (
    <main className="min-h-screen">
      <section className="relative overflow-hidden py-24 lg:py-32 text-center">
        <div className="container-main">
          <Badge variant="accent" className="mb-4">About TMT OFFICIAL</Badge>
          <h1 className="heading-1 text-5xl sm:text-6xl max-w-4xl mx-auto mb-6">Technology, creativity and community.</h1>
          <p className="body-lg text-xl text-[rgb(var(--color-text-muted))] max-w-3xl mx-auto">A platform for videos, projects and practical technology learning—built for curious people and creators.</p>
        </div>
      </section>
      <section className="section bg-[rgb(var(--color-bg-elevated))]">
        <div className="container-main">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="heading-1 text-3xl mb-4">Our Mission</h2>
            <p className="body-lg text-[rgb(var(--color-text-muted))]">Make technology content accessible, useful and community-led.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <Card key={title} variant="elevated" padding="lg">
                <Icon className="w-8 h-8 text-[rgb(var(--color-accent))] mb-4" />
                <h3 className="heading-3 text-lg mb-2">{title}</h3>
                <p className="body-sm text-[rgb(var(--color-text-muted))]">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-main text-center">
          <h2 className="heading-1 text-3xl mb-4">Explore TMT OFFICIAL</h2>
          <p className="body-md text-[rgb(var(--color-text-muted))] mb-6">Discover the latest videos and projects.</p>
          <Link to="/videos" className="btn-primary inline-flex items-center gap-2">Explore Videos <ArrowRight className="w-5 h-5" /></Link>
        </div>
      </section>
    </main>
  );
}
