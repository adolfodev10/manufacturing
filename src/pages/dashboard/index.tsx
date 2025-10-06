export const Dashboard = () => {
  return (
    <main className="w-full justify-between overflow-hidden bg-fixed bg-cover bg-center m-auto p-2">
      <div className="mt-2 flex-1 gap-3 font-sans flex flex-col-reverse md:flex-row justify-around items-center">
        <section className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <header>
            <h1 className="text-xl">Total de Clientes</h1>
          </header>
          <div>
            <h1 className="text-violet-700 text-2xl">20</h1>
            <footer>
              <p className="text-gray-700 text-sm font-normal">
                Todos os clientes cadastrados no sistema!
              </p>
            </footer>
          </div>
        </section>

        <section className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <header>
            <h1 className="text-xl">Total de Dívidas</h1>
          </header>
          <div>
            <h1 className="text-violet-700 text-2xl">120</h1>
            <footer>
              <p className="text-gray-700 text-sm font-normal">
                Todos os kilapes feitos na empresa!
              </p>
            </footer>
          </div>
        </section>

        <section className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <header>
            <h1 className="text-xl">Total de Funcionários</h1>
          </header>
          <div>
            <h1 className="text-violet-700 text-2xl">200</h1>
            <footer>
              <p className="text-gray-700 text-sm font-normal">
                Todos os que trabalham na empresa!
              </p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
};
