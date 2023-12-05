import {
  faArrowDown,
  faArrowsAltH,
  faArrowUp,
  faAsterisk,
  faBan,
  faBarcode,
  faBars,
  faBook,
  faBriefcase,
  faCalendar,
  faCalendarAlt,
  faCaretDown,
  faCaretLeft,
  faCaretRight,
  faCaretSquareRight,
  faCaretUp,
  faCheck,
  faChevronCircleLeft,
  faChevronCircleRight,
  faChevronLeft,
  faChevronRight,
  faChevronsLeft,
  faChevronsRight,
  faCircle,
  faCircleCheck,
  faCircleXmark,
  faClipboard,
  faCog,
  faCogs,
  faCopy,
  faCubes,
  faDownload,
  faEnvelopeSquare,
  faExclamationTriangle,
  faExpand,
  faExternalLinkAlt,
  faExternalLinkSquareAlt,
  faEye,
  faEyeSlash,
  faFileAlt,
  faFileArrowUp,
  faFileCirclePlus,
  faFileCode,
  faFileExclamation,
  faFileExport,
  faFileInvoice,
  faFileMagnifyingGlass,
  faFilePdf,
  faFilePlus,
  faFont,
  faGear,
  faGripLines,
  faGripLinesVertical,
  faHashtag,
  faHeartbeat,
  faIdCard,
  faImage,
  faInfo,
  faInfoCircle,
  faKey,
  faLink,
  faListAlt,
  faLock,
  faMinusCircle,
  faPlay,
  faPlus,
  faPlusCircle,
  faPowerOff,
  faQuestion,
  faQuestionCircle,
  faRecycle,
  faRedo,
  faRoute,
  faS,
  faSearch,
  faServer,
  faSignInAlt,
  faSitemap,
  faSpinner,
  faSquare,
  faStickyNote,
  faTable,
  faTasks,
  faTh,
  faThList,
  faThumbsDown,
  faThumbsUp,
  faTimes,
  faTrash,
  faTriangleExclamation,
  faUpload,
  faUser,
  faUserClock,
  faUserMd,
  faUsers,
  faUserSecret,
  faWindowMaximize,
  faWindowMinimize,
  faWindowRestore,
  faSave,
  IconDefinition,
  faHouse,
  faMemoCircleInfo,
  faPhoneVolume,
  faGraduationCap,
} from "@fortawesome/pro-solid-svg-icons"

export const BASE_URL = "http://localhost:8080/rest/v1/"
export const FeContextPath = "/dm"

export const METHODS = {
  GET: "get",
  POST: "post",
  DELETE: "delete",
  PUT: "put",
}

export const RestApiDateFormat = "yyyy-MM-dd'T'HH:mm:ss.SSSZZZ"

// the name of the field array used for the key bindings on the admin screens
export const fieldArrayName = "currentBindings"

export const UserLocale = navigator.language

export const RESOURCES = {
  frontendPath: function (path: string): string {
    return FeContextPath + (path.startsWith("/") ? path : "/" + path)
  },
  DOC_DEFS: "document-defs",
  DOCUMENT_IMPORTS: "applications/web-import",
  KEY_DEFS: "key-defs",
  DOCUMENTS: "documents",
  SESSIONS: "sessions",
  USERS: "users",
}

export const config = {
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
}

export const ROUTES = {
  APPLICATIONS: {
    id: "applications",
    label: "Applications",
    icon: "applications",
  },
  ADMINISTRATION: {},
}

// Simple prop type mixins for use where things need to know about mobile or collapse context
export type CollapseProps = {
  collapse: boolean
}

export type MobileProps = {
  mobile: boolean
}

/**
 * TODO sort alphabetically
 */
export enum IconType {
  Clipboard = "clipboard",
  Route = "route",
  Server = "server",
  ShowDocument = "show-document",
  ShowInput = "show-input",
  ThumbsUp = "thumbs-up",
  ThumbsDown = "thumbs-down",
  ArrowUp = "arrow-up",
  ArrowDown = "arrow-down",
  ArrowsAltH = "arrows-alt-h",
  Asterisk = "asterisk",
  Bars = "bars",
  Delete = "delete",
  Add = "add",
  Ban = "ban",
  Check = "check",
  Exclamation = "exclamation",
  Expand = "expand",
  Collapse = "collapse",
  Refresh = "refresh",
  Cross = "cross",
  Back = "back",
  Next = "next",
  Question = "question",
  QuestionCircle = "question-circle",
  Administration = "administration",
  AddressBook = "address-book",
  ChangePassword = "change-password",
  User = "user",
  Logout = "logout",
  Download = "download",
  CaretLeft = "caret-left",
  CaretRight = "caret-right",
  CaretUp = "caret-up",
  CaretDown = "caret-down",
  CaretSquareRight = "caret-square-right",
  Applications = "applications",
  Users = "users",
  Roles = "roles",
  Groups = "groups",
  DocDefs = "doc-defs",
  Key = "key",
  KeyDefs = "key-defs",
  NoteDefs = "note-defs",
  BatchDefs = "batch-defs",
  Managers = "managers",
  Settings = "settings",
  ApiKeys = "api-keys",
  Auditing = "auditing",
  DocumentRetention = "document-retention",
  Email = "email",
  Ldap = "ldap",
  Licensing = "licensing",
  Login = "login",
  Export = "export",
  Import = "import",
  Imports = "imports",
  Lock = "lock",
  Modules = "modules",
  Search = "search",
  Sessions = "sessions",
  Heartbeat = "heartbeat",
  Status = "status",
  Locks = "locks",
  Batches = "batches",
  Documents = "documents",
  Reports = "reports",
  Plus = "plus",
  Minus = "minus",
  Information = "information",
  InformationCircle = "information-circle",
  FilePDF = "file-pdf",
  Eye = "eye",
  EyeSlash = "eye-slash",
  OriginalSize = "original-size",
  ExternalLink = "external-link",
  ExternalLinkSquare = "external-link-square",
  Minimize = "minimize",
  Maximize = "maximize",
  Restore = "restore",
  Gear = "gear",
  GripHorizontal = "grip-horizontal",
  GripVertical = "grip-vertical",
  FileCirclePlus = "file-circle-plus",
  FileExport = "file-export",
  TableView = "table-view",
  Image = "image",
  Save = "icon-save",
  Copy = "copy",
  Spinner = "spinner",
  Circle = "circle",
  Square = "square",
  Play = "triangle",
  Hash = "hash",
  Calendar = "calendar",
  Font = "font",
  System = "system",
  DocumentSearch = "document-search",
  ChevronsLeft = "chevrons-left",
  ChevronsRight = "chevrons-right",
  FileReplace = "file-replace",
  FileCreate = "file-create",
  FileWarning = "file-warning",
  CircleCheck = "circle-check",
  CircleCross = "circle-cross",
  TriangleExclamation = "triangle-exclamation",
  Barcode = "barcode",
  Home="home",
  Account = "account",
  Support = "support",
  Academy = "academy",
}

/* Defining a set of icons mapped to names that mean something in DM. Not sure how this will eventually look so this is fine for now */
export const iconTypeLookup = (type: IconType): IconDefinition => {
  switch (type) {
    case IconType.TriangleExclamation:
      return faTriangleExclamation
    case IconType.CircleCheck:
      return faCircleCheck
    case IconType.CircleCross:
      return faCircleXmark
    case IconType.FileReplace:
      return faFileArrowUp
    case IconType.FileCreate:
      return faFilePlus
    case IconType.FileWarning:
      return faFileExclamation
    case IconType.Asterisk:
      return faAsterisk
    case IconType.Bars:
      return faBars
    case IconType.ExternalLink:
      return faExternalLinkAlt
    case IconType.ExternalLinkSquare:
      return faExternalLinkSquareAlt
    case IconType.ShowDocument:
      return faFileInvoice
    case IconType.ShowInput:
      return faTable
    case IconType.ThumbsUp:
      return faThumbsUp
    case IconType.ThumbsDown:
      return faThumbsDown
    case IconType.Eye:
      return faEye
    case IconType.EyeSlash:
      return faEyeSlash
    case IconType.ArrowUp:
      return faArrowUp
    case IconType.ArrowDown:
      return faArrowDown
    case IconType.ArrowsAltH:
      return faArrowsAltH
    case IconType.Delete:
      return faTrash
    case IconType.Login:
      return faSignInAlt
    case IconType.Add:
      return faPlus
    case IconType.Ban:
      return faBan
    case IconType.Plus:
      return faPlusCircle
    case IconType.Minus:
      return faMinusCircle
    case IconType.Check:
      return faCheck
    case IconType.Refresh:
      return faRedo
    case IconType.Cross:
      return faTimes
    case IconType.Back:
      return faChevronLeft
    case IconType.Next:
      return faChevronRight
    case IconType.Question:
      return faQuestion
    case IconType.QuestionCircle:
      return faQuestionCircle
    case IconType.Administration:
      return faCogs
    case IconType.AddressBook:
      return faBook
    case IconType.ChangePassword:
      return faLock
    case IconType.User:
      return faUserSecret
    case IconType.Logout:
      return faPowerOff
    case IconType.Download:
      return faDownload
    case IconType.CaretLeft:
      return faCaretLeft
    case IconType.CaretRight:
      return faCaretRight
    case IconType.CaretUp:
      return faCaretUp
    case IconType.CaretDown:
      return faCaretDown
    case IconType.CaretSquareRight:
      return faCaretSquareRight
    case IconType.Applications:
      return faCubes
    case IconType.Users:
      return faUser
    case IconType.Roles:
      return faUserMd
    case IconType.Groups:
      return faUsers
    case IconType.DocDefs:
      return faFileCode
    case IconType.KeyDefs:
      return faKey
    case IconType.NoteDefs:
      return faStickyNote
    case IconType.BatchDefs:
      return faTh
    case IconType.Managers:
      return faCog
    case IconType.Settings:
      return faBriefcase
    case IconType.ApiKeys:
      return faKey
    case IconType.DocumentRetention:
      return faRecycle
    case IconType.Auditing:
      return faListAlt
    case IconType.Email:
      return faEnvelopeSquare
    case IconType.Ldap:
      return faSitemap
    case IconType.Licensing:
      return faIdCard
    case IconType.Export:
      return faUpload
    case IconType.Import:
      return faDownload
    case IconType.Imports:
      return faFilePlus
    case IconType.FileExport:
      return faFileExport
    case IconType.Lock:
      return faLock
    case IconType.Modules:
      return faServer
    case IconType.Status:
      return faTasks
    case IconType.Heartbeat:
      return faHeartbeat
    case IconType.Locks:
      return faLink
    case IconType.Batches:
      return faCopy
    case IconType.Documents:
      return faFileAlt
    case IconType.Reports:
      return faCalendarAlt
    case IconType.Collapse:
      return faChevronCircleLeft
    case IconType.Expand:
      return faChevronCircleRight
    case IconType.Information:
      return faInfo
    case IconType.InformationCircle:
      return faInfoCircle
    case IconType.FilePDF:
      return faFilePdf
    case IconType.Key:
      return faKey
    case IconType.Search:
      return faSearch
    case IconType.Exclamation:
      return faExclamationTriangle
    case IconType.OriginalSize:
      return faExpand
    case IconType.Minimize:
      return faWindowMinimize
    case IconType.Maximize:
      return faWindowMaximize
    case IconType.GripHorizontal:
      return faGripLines
    case IconType.GripVertical:
      return faGripLinesVertical
    case IconType.Restore:
      return faWindowRestore
    case IconType.Gear:
      return faGear
    case IconType.Sessions:
      return faUserClock
    case IconType.FileCirclePlus:
      return faFileCirclePlus
    case IconType.Server:
      return faServer
    case IconType.TableView:
      return faThList
    case IconType.Image:
      return faImage
    case IconType.Save:
      return faSave
    case IconType.Copy:
      return faCopy
    case IconType.Route:
      return faRoute
    case IconType.Spinner:
      return faSpinner
    case IconType.Circle:
      return faCircle
    case IconType.Square:
      return faSquare
    case IconType.Play:
      return faPlay
    case IconType.Hash:
      return faHashtag
    case IconType.Calendar:
      return faCalendar
    case IconType.Font:
      return faFont
    case IconType.System:
      return faS
    case IconType.Clipboard:
      return faClipboard
    case IconType.DocumentSearch:
      return faFileMagnifyingGlass
    case IconType.ChevronsLeft:
      return faChevronsLeft
    case IconType.ChevronsRight:
      return faChevronsRight
    case IconType.Barcode:
      return faBarcode
    case IconType.Home:
      return faHouse
    case IconType.Account:
      return faMemoCircleInfo
    case IconType.Support:
      return faPhoneVolume
    case IconType.Academy:
      return faGraduationCap

    default:
      return faInfo // TODO
  }
}

/**
 * Defines a set of standardised color names that can be passed around as strings
 */
export enum ColorName {
  Transparent = "transparent",
  Green = "Green",
  LightGreen = "LightGreen",
  DarkGreen = "DarkGreen",
  Red = "Red",
  Magenta = "Magenta",
  BabyBlue = "BabyBlue",
  LightBlue = "LightBlue",
  Blue = "Blue",
  DarkBlue = "DarkBlue", // The @sn approved color naming system!
  Black = "Black",
  White = "White",
  Gray = "Gray",
  LightGray = "LightGray",
  DarkGray = "DarkGray",
  DarkestGray = "DarkestGray",
  Lavender = "Lavender",
  Grape = "Grape",
  Purple = "Purple",
  Pink = "Pink",
  LightPink = "LightPink",
  Orange = "Orange",
  Peach = "Peach",
  Carrot = "Carrot",
  Lime = "Lime",
}

/**
 * Looks up the desired color value based on the ColorName
 */
export const colorLookup = (color: ColorName): string => {
  switch (color) {
    case ColorName.Transparent:
      return "transparent"
    case ColorName.Green:
      return "#81C784"
    case ColorName.Lime:
      return "#32CD32"
    case ColorName.LightGreen:
      return "#c8e6c9"
    case ColorName.DarkGreen:
      return "#4caf50"
    case ColorName.Red:
      return "#E57373"
    case ColorName.Magenta:
      return "#E91E63"
    case ColorName.BabyBlue:
      return "#b3e5fc"
    case ColorName.LightBlue:
      return "#4fc3f7"
    case ColorName.Blue:
      return "#03a9f4"
    case ColorName.DarkBlue:
      return "#003e7e"
    case ColorName.Black:
      return "#000"
    case ColorName.White:
      return "#fff"
    case ColorName.Gray:
      return "#cacaca"
    case ColorName.DarkGray:
      return "#777"
    case ColorName.DarkestGray:
      return "#474747"
    case ColorName.LightGray:
      return "#f2f2f2"
    case ColorName.Lavender:
      return "#9999FF"
    case ColorName.Purple:
      return "#5100B3"
    case ColorName.Grape:
      return "#AB13D5"
    case ColorName.Pink:
      return "#ffcdd2"
    case ColorName.LightPink:
      return "#ffeaec"
    case ColorName.Orange:
      return "#ffc54d"
    case ColorName.Peach:
      return "#fddbb6"
    case ColorName.Carrot:
      return "#ff8c00"
    default:
      return "#ccc" // TODO FIX
  }
}

export enum InputType {
  INPUT = "INPUT",
  DROPDOWN = "DROPDOWN",
}

export enum ImportErrorTypes {
  IncorrectDocumentDefinition = "INCORRECT_DOCUMENT_DEFINITION",
  IncorrectDocumentID = "INCORRECT_DOCUMENT_ID",
  InvalidKeysPresent = "INVALID_KEYS_PRESENT",
  MissingRequiredKeys = "MISSING_REQUIRED_KEYS",
  ReadOnlyKeysValueMismatch = "READ_ONLY_KEYS_VALUE_MISMATCH",
  HiddenKeysValueMismatch = "HIDDEN_KEYS_VALUE_MISMATCH",
  DropdownKeysValueMismatch = "DROPDOWN_KEYS_VALUE_MISMATCH",
  InvalidRegexKeysValue = "INVALID_REGEX_KEYS_VALUE",
  InvalidImportName = "INVALID_IMPORT_NAME",
  BadRequest = "BAD_REQUEST",
}

export type ValuesInObject<T> = T[keyof T]
