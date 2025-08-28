import Axios from "npm:axios";
import { FreshContext, Handlers, PageProps } from "$fresh/server.ts";
import CharactersContainer from "../components/CharactersContainer.tsx";

type Character = {
  id: string;
  name: string;
  image: string;
};

type Data = {
  characters: Array<Character>;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  searchName?: string;
  searchStatus?: string;
};

type CharacterAPI = {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Array<{
    id: string;
    name: string;
    status: string;
    species: string;
    type: string;
    gender: string;
    origin: {
      name: string;
      url: string;
    };
    location: {
      name: string;
      url: string;
    };
    image: string;
    episode: string[];
    url: string;
    created: string;
  }>;
};

export const handler: Handlers = {
  GET: async (req: Request, ctx: FreshContext<unknown, Data>) => {
    const webURL = new URL(req.url);
    
    // Obtengo parámetros de búsqueda y paginación
    const name = webURL.searchParams.get("name");
    const status = webURL.searchParams.get("status");
    const page = parseInt(webURL.searchParams.get("page") || "1");
    
    let url = "https://rickandmortyapi.com/api/character";
    const params = new URLSearchParams();
    
    params.append("page", page.toString()); // Añado la página
    
    // Añado el nombre y el status
    if (name && name.trim()) params.append("name", name.trim()); 
    if (status && status.trim()) params.append("status", status.trim());
    
    url = `${url}?${params.toString()}`;
    
    try {
      const response = await Axios.get<CharacterAPI>(url); // Realizo la petición a la API mediante Axios
      const data = response.data;
      
      return ctx.render({
        characters: data.results.map(char => ({
          id: char.id,
          name: char.name,
          image: char.image,
        })),
        currentPage: page,
        totalPages: data.info.pages,
        hasNextPage: data.info.next !== null,
        hasPrevPage: data.info.prev !== null,
        searchName: name || undefined,
        searchStatus: status || undefined,
      });
    } catch (e) {
      console.error("Error fetching characters:", e);

      // Redirijo a la página 1 si hay un error
      if (page > 1) {
        const redirectURL = new URL(req.url);
        redirectURL.searchParams.set("page", "1");
        return new Response("", {
          status: 302,
          headers: { Location: redirectURL.toString() },
        });
      }

      // Muestro una página vacía si hay un error
      return ctx.render({
        characters: [],
        currentPage: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
        searchName: name || undefined,
        searchStatus: status || undefined,
      });
    }
  },
};

// Página donde muestros el contenedor de personajes
const Page = (props: PageProps<Data>) => {
  const { characters, currentPage, totalPages, hasNextPage, hasPrevPage, searchName, searchStatus } = props.data;

  return (
    <div>
      <head>
        <title>Rick and Morty Characters - Página {currentPage}</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <CharactersContainer 
        characters={characters}
        currentPage={currentPage}
        totalPages={totalPages}
        hasNextPage={hasNextPage}
        hasPrevPage={hasPrevPage}
        searchName={searchName}
        searchStatus={searchStatus}
      />
    </div>
  );
};

export default Page;