<script lang="ts">
	import Logo from '#lib/assets/logo.webp';
	import AboutImg from '#lib/assets/ueberuns.webp';
</script>

<section id="ueberuns" class="mx-auto w-full max-w-7xl justify-center p-4 py-6 text-center lg:py-8">
	<h2 class="text-4xl font-extrabold text-hcss-primary-950">Das sind wir</h2>

	<!-- TODO: Add images -->
	<hr class="my-6 border-gray-200 sm:mx-auto lg:my-8" />
	<p class="mx-auto my-8 max-w-7xl text-justify font-light text-gray-600">
		Sie ist eine Institution in Helmstedt und weiter Umgebung, die Helmstedter Chor- und
		Singschule mit ihrem Konzertchor. Ihren Ursprung hat sie in den Helmstedter Chorknaben, 1970
		vom Kinderarzt Helfrid Israel gegründet. Eine einzige Erfolgsgeschichte, sah Israel den
		gesanglich-musikalischen Erfolg doch eng mit einem jugendpflegerischen Auftrag verbunden.
		Tiefere Einblicke in die Geschichte des Chores und der Chor- und Singschule gibt es in
		unserer Chronik.
	</p>

	<div class="grid grid-cols-1 items-start gap-8 xl:grid-cols-3">
		<p class="text-justify font-light text-gray-600">
			Heute sind wir ein gemischter Chor mit allen üblichen Stimmen. Unsere Gemeinschaft
			basiert auf den Bindegliedern Musik, Gesang und Respekt. Wir sind etwa 34 Sängerinnen
			und Sänger im Alter zwischen 10 und 80 Jahren. Jeder Charakter ist akzeptierter Teil des
			Chores, jeder Mensch darf und soll so sein, wie er nunmal ist, denn letztlich geht es um
			die Stimmen. Niemand spürt Missgunst oder Konkurrenz, jeder darf und soll sich
			entfalten. Und wenn dich das jetzt anspricht, dann komm doch einfach mal dazu. Wir
			freuen uns auf dich. Die Lage des Chorstudios in Helmstedt ist geradezu als
			Ausgangspunkt für außerchorische Aktivitäten prädestiniert.
		</p>
		<img class="mx-auto self-center rounded-lg" src={AboutImg} alt="Placeholder" />
		<p class="text-justify font-light text-gray-600">
			Choristenleben ist vielfältig und voller Abenteuer. Im Vordergrund steht aber immer das
			gemeinsame Singen. So sind wir eben. Die Proben des Chores und die
			musikalisch-sängerische Ausbildung im Rahmen der Singschule finden übrigens unabhängig
			voneinander statt. Einzelunterrichte gibt es im Pförtnerhaus St. Marienberg Helmstedt
			satt. Der Chor probt im Gemeindehaus St. Marienberg. Männer sowie Frauen und Kinder
			proben zudem separat. Alle Zeiten findest du in unseren Angeboten. Selbstverständlich
			darfst du auch am Gesangsunterricht teilnehmen, ohne Mitglied im Chor zu sein. Dafür
			haben wir eine Gesangsklasse eingerichtet.
		</p>
	</div>
	<div class="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
		<div class="flex flex-col rounded-lg bg-white p-6 shadow-lg">
			<h3 class="mb-2 text-lg font-bold text-hcss-primary-950">
				Helmstedter Chor- und Singschule e.V.
			</h3>
			<p class="text-justify text-gray-700">
				Der Verein Helmstedter Chor- und Singschule e.V. ist der Trägerverein des
				Singschulangebote und des Konzertchores. Auch die Gesangsklasse ist letztlich ein
				Angebot des Vereins. Die Funktionsträger des Vereins sind:
			</p>
			<ul class="my-4 ml-7 list-disc text-start text-gray-900">
				<li>1. Vorsitzender: Stefan PD Runge</li>
				<li>2. Vorsitzende: Marina Golombeck</li>
				<li>Kassiererin: Gesa von Rützen-Kositzkau</li>
				<li>Beisitzer: Lucas Schwaiger und Helena Wedekind</li>
			</ul>
			<p class="text-justify text-gray-700">
				Den Verein erreichst du am besten per <a
					href="mailto:HCSS38350@gmx.de"
					class="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-100 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-0"
				>
					E-Mail
				</a>. Du musst nicht zwingend Mitglied im Verein sein, um zum Beispiel Gesangs- oder
				Klavierunterricht zu nehmen. Wenn du eintreten möchtest: Hier gibt es den Antrag.
			</p>
			<img
				src={Logo}
				alt="Logo der Helmstedter Chor- und Singschule"
				class="mx-auto my-auto hidden w-48 md:block"
			/>
		</div>
		<div class="rounded-lg bg-white p-6 shadow-lg">
			<h3 class="mb-2 text-lg font-bold text-hcss-primary-950">Förderverein</h3>
			<p class="text-justify text-gray-700">
				Die Helmstedter Chor- und Singschule finanziert sich hauptsächlich durch die
				Beiträge ihrer Mitglieder, aber auch durch Zuschüsse von Stadt und Landkreis
				Helmstedt und nicht zuletzt durch Spenden. Größere Projekte werden zudem durch
				Mittel aus verschiedenen Stiftungen finanziell abgesichert. Außerdem kannst du die
				Arbeit der Singschule über den Förderverein Helmstedter Chorknaben e.V.
				unterstützen. <br /><br />
				Zweck des Verein ist die Unterstützung der musikalisch, jugendpflegerischen und sozialen
				Arbeit der Helmstedter Chor- und Singschule. Konkret:
			</p>
			<ul class="my-4 ml-7 list-disc text-start text-gray-900">
				<li>
					Erhaltung der Helmstedter Chor- und Singschule für ein vielfältiges
					Kulturangebot im Landkreis Helmstedt.
				</li>
				<li>
					Bewahrung eines "singenden Botschafters" - Die Region wird durch den Chor bei
					jedem Auftritt repräsentiert.
				</li>
				<li>
					Weiterführung der musikalischen Ausbildung von Jungen und Mädchen aus Helmstedt
					und Umgebung.
				</li>
				<li>Förderung von Toleranz, Teamwork und sozialer Kompetenz.</li>
				<li>
					Bewahrung des Chores als Anlaufpunkt für Kinder und Jugendliche auch über die
					Musik hinaus.
				</li>
			</ul>
			<p class="text-justify text-gray-700">
				Wenn du einen dieser Zwecke für wichtig hältst, dann sei einfach dabei. Hier findest
				du ein Anmeldeformular. Für alle, die einfach spenden wollen, hier die
				Bankverbindung:<br /><br />Förderverein Helmstedter Chorknaben e.V.<br />
				IBAN: DE 21270925553026710200<br />BIC: GENODEF1WFV
			</p>
		</div>
	</div>
</section>
