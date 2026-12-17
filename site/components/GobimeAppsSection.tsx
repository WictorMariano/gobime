"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { AppFolderCard } from "@/site/components/apps/AppFolderCard";
import { AppShowcaseModal } from "@/site/components/apps/AppShowcaseModal";
import { usePublicTheme } from "@/site/components/PublicTheme";
import { gobimeApps } from "@/site/content/gobime-apps";
import { BalancedHeading } from "@/site/components/studio/BalancedHeading";

export function GobimeAppsSection() {
  const { theme } = usePublicTheme();
  const tone = theme === "light" ? "light" : "dark";
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <section
      className="r-section r-software-section"
      id="sistemas"
      aria-labelledby="sistemas-heading"
    >
      <div className="r-container">
        <div className="r-section-heading r-apps-heading">
          <BalancedHeading id="sistemas-heading" text={gobimeApps.title} />
          <p>{gobimeApps.intro}</p>
          <Link className="r-text-link" href="/sistemas">
            Conhecer plataformas e apps <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="r-apps-folders">
          {gobimeApps.items.map((app, index) => (
            <AppFolderCard
              key={app.id}
              name={app.name}
              description={app.description}
              image={app.image}
              status={app.status}
              onOpen={() => setActiveIndex(index)}
              forceClosed={activeIndex === null}
              tone={tone}
              appearDelay={index * 70}
            />
          ))}
        </div>

        <AppShowcaseModal
          apps={gobimeApps.items}
          index={activeIndex}
          onIndexChange={setActiveIndex}
          onClose={() => setActiveIndex(null)}
          tone={tone}
        />

        <div className="r-custom">
          <div>
            <h3>
              Seu processo pede <span>um sistema próprio?</span>
            </h3>
            <p>
              Também criamos sistemas personalizados a partir da rotina, dos
              desafios e das pessoas da sua empresa.
            </p>
          </div>
          <Link className="r-button r-primary r-custom-cta" href="/briefing-sistem">
            Desenhar meu sistema <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
