import Image from "next/image";
import Link from "next/link";
import { getPublicTeamMembers, isLicensedTeamMember } from "@/lib/team";

const agents = getPublicTeamMembers().filter(
  member => ["Aimee Heath", "Kristi Wright", "Cathy Franklin"].includes(member.name)
    && isLicensedTeamMember(member) && member.image,
);

export default function MeetSpokaneAgents() {
  if (!agents.length) return null;
  return (
    <Link href="/our-team" prefetch={false} data-site-action="team_intro_click"
      className="mt-4 inline-flex flex-wrap items-center gap-3 rounded-lg text-base font-semibold text-blue-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
      <span className="flex -space-x-1">
        {agents.map(member => (
          <Image key={member.name} src={member.image!} alt={member.name} width={44} height={44}
            loading="lazy" sizes="44px" className="size-11 rounded-full border-2 border-white object-cover object-top" />
        ))}
      </span>
      Meet our licensed Spokane team
    </Link>
  );
}
